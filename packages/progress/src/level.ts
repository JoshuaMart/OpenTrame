import type { Level } from '@libreanglais/schema'
import { dayOf, type Attempt } from './attempt.ts'
import type { CourseContent } from './course.ts'
import { MAX_QUESTIONS } from './placement.ts'

/** Questions needed before saying anything about a level. */
const ENOUGH = 2
const HELD = 0.7

export interface LevelResult {
  level: Level
  asked: number
  right: number
  /** `unknown`: not enough questions. */
  verdict: 'held' | 'work' | 'unknown'
}

/**
 * An estimate, never a certificate: the levels of the skills are those of the author, and a quick test has ten questions.
 * `estimate` is the highest level held, with no failed level below it. Null for a course without levels, or when nothing is held.
 */
export function estimateLevel({ course }: CourseContent, answers: readonly { skillId: string; correct: boolean }[]): { levels: LevelResult[]; estimate: Level | null } {
  const order = [...new Set(course.skills.flatMap((s) => s.level ?? []))].toSorted()
  const levels = order.map((level): LevelResult => {
    const own = answers.filter((a) => course.skills.find((s) => s.id === a.skillId)?.level === level)
    const right = own.filter((a) => a.correct).length
    return { level, asked: own.length, right, verdict: own.length < ENOUGH ? 'unknown' : right / own.length >= HELD ? 'held' : 'work' }
  })
  const firstWeak = levels.findIndex((l) => l.verdict === 'work')
  const below = firstWeak < 0 ? levels : levels.slice(0, firstWeak)
  return { levels, estimate: below.findLast((l) => l.verdict === 'held')?.level ?? null }
}

/** Fewer skills than this: it was « Je connais déjà », or a test stopped at once. */
const SEVERAL = 3

/** The answers of the last quick test, found again among all the answers. Empty if there was none. */
export function lastTest(attempts: readonly Attempt[], courseId: string): Attempt[] {
  const all = attempts.filter((a) => a.courseId === courseId && a.source === 'placement').toSorted((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
  const test: Attempt[] = []
  for (const a of all.toReversed()) {
    const again = test.some((t) => t.lessonId === a.lessonId && t.stepId === a.stepId)
    if (test.length === MAX_QUESTIONS || again || (test[0] && dayOf(test[0].at) !== dayOf(a.at))) break
    test.unshift(a)
  }
  return new Set(test.map((a) => a.skillId)).size >= SEVERAL ? test : []
}
