import { isAssessable } from '@opentrame/schema'
import type { CourseContent } from './course.ts'

/** Two right answers to two different exercises: the skill is passed. One mistake: it is not. */
export const PASS = 2
export const MAX_QUESTIONS = 10

export interface Question {
  skillId: string
  lessonId: string
  stepId: string
}
export interface PlacementAnswer extends Question {
  correct: boolean
}

export type Verdict = 'passed' | 'failed' | 'untested'

const exercisesOf = ({ course, lessons }: CourseContent, skillId: string): Question[] =>
  (course.skills.find((s) => s.id === skillId)?.lessons ?? []).flatMap((lessonId) =>
    (lessons.find((l) => l.id === lessonId)?.steps ?? []).filter(isAssessable).map((s) => ({ skillId, lessonId, stepId: s.id })),
  )

/** A skill with a single exercise cannot be assessed. Listening does not count: there is no voice here. */
export const canAssess = (content: CourseContent, skillId: string) => exercisesOf(content, skillId).length >= PASS

function verdictOf(answers: readonly PlacementAnswer[], skillId: string): Verdict | 'started' {
  const own = answers.filter((a) => a.skillId === skillId)
  if (own.some((a) => !a.correct)) return 'failed'
  return own.length >= PASS ? 'passed' : own.length ? 'started' : 'untested'
}

/**
 * Next question, or null at the end. After a success it goes further in the course, after a mistake it comes back.
 * Every skill is tested if there is room: nothing is deduced from another skill.
 * The stages beyond the goal are left out: ten questions are for the way to the goal.
 * `only`: a single skill, for « Je connais déjà ».
 */
export function nextQuestion(content: CourseContent, answers: readonly PlacementAnswer[], only?: string): Question | null {
  if (answers.length >= MAX_QUESTIONS) return null
  const { skills: all, stages } = content.course
  const beyond = new Set(stages?.filter((s) => s.beyond).map((s) => s.id))
  const skills = all.filter((s) => (only ? s.id === only : !beyond.has(s.stage ?? '')) && canAssess(content, s.id)).map((s) => s.id)
  const verdicts = skills.map((id) => verdictOf(answers, id))
  let at = verdicts.indexOf('started')
  if (at < 0) {
    const low = verdicts.lastIndexOf('passed')
    const above = verdicts.findIndex((v, i) => v === 'failed' && i > low)
    const between = verdicts.flatMap((v, i) => (v === 'untested' && i > low && i < (above < 0 ? skills.length : above) ? [i] : []))
    at = between[Math.floor((between.length - 1) / 2)] ?? verdicts.indexOf('untested')
  }
  const skillId = skills[at]
  if (!skillId) return null
  return exercisesOf(content, skillId).find((q) => !answers.some((a) => a.lessonId === q.lessonId && a.stepId === q.stepId)) ?? null
}

export interface PlacementResult {
  skills: { id: string; verdict: Verdict }[]
  /**
   * First failed skill, or else the first one that was not tested. Null if everything is passed.
   * In a course with stages, not before the stage of the last passed skill: someone who finds forks can move the pieces.
   */
  start: string | null
}

export function placementResult({ course }: CourseContent, answers: readonly PlacementAnswer[]): PlacementResult {
  const skills = course.skills.map((s) => {
    const v = verdictOf(answers, s.id)
    /* Stopped after one right answer: not enough to say anything. */
    return { id: s.id, verdict: v === 'started' ? ('untested' as const) : v }
  })
  const passed = course.skills.findLast((s) => skills.some((v) => v.id === s.id && v.verdict === 'passed'))?.stage
  const early = new Set(course.stages && passed ? course.stages.slice(0, course.stages.findIndex((s) => s.id === passed)).map((s) => s.id) : [])
  const later = skills.filter((s) => !early.has(course.skills.find((k) => k.id === s.id)!.stage ?? ''))
  return { skills, start: (skills.find((s) => s.verdict === 'failed') ?? later.find((s) => s.verdict === 'untested'))?.id ?? null }
}
