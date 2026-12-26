import type { Problem } from '@opentrame/schema'
import { dayFromNumber, dayNumber, dayOf, type Attempt } from './attempt.ts'
import { courseProgress, type CourseContent } from './course.ts'

/** Problems in one series. */
export const SERIES = 6
/** Distance from the estimate. One is above it, and announced. The last one is easy. */
const GAPS = [-300, -200, -200, 50, -200, -300] as const
export const CHALLENGE = 3
/** Above its target by more than this, a challenge would be failed three times out of four. */
const TOO_HARD = 150
/** After two mistakes in a row. */
const RELIEF = -400
/** « Plus facile », « Plus difficile ». */
export const SHIFT = 150
/** Starting too low costs an easy series. Starting too high costs the wish to go on. */
const START = 350
const FLOOR = 250
/** The first answers move the estimate faster. */
const FAST = 12
/** A failed problem comes back the next day, then once more. */
const AGAIN = [1, 4] as const
/** Problems that come back, in one series. */
const RETURNING = 2
/** Mistakes among the last tries of a skill, before its lesson is suggested. */
const STUCK = { wrong: 3, among: 5 }

export const problemAttempts = (attempts: readonly Attempt[], courseId: string) => attempts.filter((a) => a.courseId === courseId && a.source === 'problem' && !a.retry)

const chance = (level: number, difficulty: number) => 1 / (1 + 10 ** ((difficulty - level) / 400))

/** What the learner solves about half of the time. Only used to choose: it is not an Elo, and never shown as one. */
export function problemLevel(attempts: readonly Attempt[], courseId: string, rating?: number): number {
  const start = rating === undefined ? START : Math.max(START - 50, rating - 300)
  return problemAttempts(attempts, courseId)
    .toSorted((a, b) => Date.parse(a.at) - Date.parse(b.at))
    .reduce((level, a, i) => {
      if (a.difficulty === undefined) return level
      const score = a.correct ? (a.assisted ? 0.5 : 1) : 0
      return Math.max(FLOOR, level + (i < FAST ? 80 : 32) * (score - chance(level, a.difficulty)))
    }, start)
}

/** Only skills already met in a lesson, or answered at the test. */
export function openProblems(content: CourseContent, attempts: readonly Attempt[]): Problem[] {
  const progress = courseProgress(content, attempts)
  return (content.problems ?? []).filter((p) => (progress.get(p.skill)?.state ?? 'unseen') !== 'unseen')
}

/** Failed problems whose day has come, the oldest first. */
export function returningProblems(content: CourseContent, attempts: readonly Attempt[], today: string): Problem[] {
  const own = problemAttempts(attempts, content.course.id).toSorted((a, b) => Date.parse(a.at) - Date.parse(b.at))
  return openProblems(content, attempts)
    .flatMap((problem) => {
      const tries = own.filter((a) => a.stepId === problem.id)
      const failed = tries.findLastIndex((a) => !a.correct || a.assisted)
      if (failed < 0) return []
      const wait = AGAIN[tries.length - 1 - failed]
      if (wait === undefined) return []
      const due = dayFromNumber(dayNumber(dayOf(tries.at(-1)!.at)) + wait)
      return due <= today ? [{ problem, due }] : []
    })
    .toSorted((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0))
    .map((r) => r.problem)
}

export interface Pick {
  problem: Problem
  kind: 'again' | 'easy' | 'level' | 'challenge'
}

export interface Series {
  /** Already answered in this series, in order. `right`: at the first try, without help. */
  done: readonly { problem: Problem; right: boolean }[]
  /** Passed without an answer: not shown again in this series. */
  passed?: readonly string[]
  /** Asked by the learner, a multiple of SHIFT. */
  shift?: number
  rating?: number | undefined
}

/** The next problem, or null at the end. One at a time: two mistakes in a row change what follows. */
export function nextProblem(content: CourseContent, attempts: readonly Attempt[], today: string, { done, passed = [], shift = 0, rating }: Series): Pick | null {
  const at = done.length
  if (at >= SERIES) return null
  const used = new Set([...done.map((d) => d.problem.id), ...passed])
  const tired = at >= 2 && done.slice(-2).every((d) => !d.right)

  /* Never first nor last: a series starts and ends with something easy. */
  if (!tired && (at === 1 || at === 4)) {
    const again = returningProblems(content, attempts, today).slice(0, RETURNING).find((p) => !used.has(p.id))
    if (again) return { problem: again, kind: 'again' }
  }
  const tried = new Set(problemAttempts(attempts, content.course.id).map((a) => a.stepId))
  const open = openProblems(content, attempts).filter((p) => !used.has(p.id))
  const fresh = open.filter((p) => !tried.has(p.id))
  /* Everything was tried once: known problems are better than none. */
  const pool = fresh.length ? fresh : open
  if (!pool.length) return null

  const gap = tired ? RELIEF : GAPS[at]!
  const level = problemLevel(attempts, content.course.id, rating)
  const target = level + shift + gap
  /* The bank has holes: a challenge must really be above the estimate, and the others must not. If there is none, the closest will do. */
  const fitting = (list: Problem[]) => list.filter((p) => (gap > 0 ? p.difficulty > level && p.difficulty <= target + TOO_HARD : p.difficulty <= Math.max(level, target)))
  /* An easy problem seen before is better than a new one that is too hard. */
  const fits = [pool, gap > 0 ? [] : open].map(fitting).find((list) => list.length) ?? []
  /* Close enough in difficulty, then the skill met longest ago in this series: the learner is not told which one it is. */
  const near = (fits.length ? fits : pool).toSorted((a, b) => Math.abs(a.difficulty - target) - Math.abs(b.difficulty - target)).slice(0, 12)
  const width = Math.abs(near[0]!.difficulty - target) + 60
  const seen = (p: Problem) => done.findLastIndex((d) => d.problem.skill === p.skill)
  const problem = near.filter((p) => Math.abs(p.difficulty - target) <= width).toSorted((a, b) => seen(a) - seen(b))[0]!
  /* What it is, not what was wanted: the learner is told the truth. */
  const distance = problem.difficulty - level
  return { problem, kind: distance > 0 ? 'challenge' : distance <= -250 ? 'easy' : 'level' }
}

/** A skill that problems keep failing: more of the same helps little, its lesson does. */
export function stuckSkills(content: CourseContent, attempts: readonly Attempt[]): string[] {
  const own = problemAttempts(attempts, content.course.id).toSorted((a, b) => Date.parse(a.at) - Date.parse(b.at))
  return content.course.skills.map((s) => s.id).filter((id) => own.filter((a) => a.skillId === id).slice(-STUCK.among).filter((a) => !a.correct).length >= STUCK.wrong)
}
