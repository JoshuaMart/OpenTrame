import { isAssessable } from '@libreanglais/schema'
import type { CourseContent } from './course.ts'

/** Two right answers to two different exercises: the skill is passed. One mistake: it is not. */
export const PASS = 2

export interface Question {
  skillId: string
  lessonId: string
  stepId: string
}
export interface PlacementAnswer extends Question {
  correct: boolean
}

/** `started`: stopped after one right answer, not enough to say anything. */
export type Verdict = 'passed' | 'failed' | 'started' | 'untested'

const exercisesOf = ({ course, lessons }: CourseContent, skillId: string): Question[] =>
  (course.skills.find((s) => s.id === skillId)?.lessons ?? []).flatMap((lessonId) =>
    (lessons.find((l) => l.id === lessonId)?.steps ?? []).filter(isAssessable).map((s) => ({ skillId, lessonId, stepId: s.id })),
  )

/** A skill with a single exercise cannot be assessed. Listening does not count: there is no voice here. */
export const canAssess = (content: CourseContent, skillId: string) => exercisesOf(content, skillId).length >= PASS

export function verdictOf(answers: readonly PlacementAnswer[], skillId: string): Verdict {
  const own = answers.filter((a) => a.skillId === skillId)
  if (own.some((a) => !a.correct)) return 'failed'
  return own.length >= PASS ? 'passed' : own.length ? 'started' : 'untested'
}

/** Next question on one skill, for « Je connais déjà », or null at the end. The quick test is in `level.ts`. */
export function nextQuestion(content: CourseContent, answers: readonly PlacementAnswer[], skillId: string): Question | null {
  if (!canAssess(content, skillId) || !['untested', 'started'].includes(verdictOf(answers, skillId))) return null
  return exercisesOf(content, skillId).find((q) => !answers.some((a) => a.lessonId === q.lessonId && a.stepId === q.stepId)) ?? null
}
