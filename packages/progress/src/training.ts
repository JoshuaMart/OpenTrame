import { neededSteps, type Step } from '@opentrame/schema'
import { chaptersOf, type Chapter } from './chapters.ts'
import { attemptsOf, courseProgress, isPassed, key, lessonsOf, review, taught, teaching, type Activity, type CourseContent } from './course.ts'
import type { Attempt } from './attempt.ts'

/** About five minutes. A list of words or a dialogue is several questions. */
const SIZE = 8
const LONG = 3
const LONG_TYPES: ReadonlySet<Step['type']> = new Set(['words', 'dialogue'])

/** Skills already met in a lesson, or passed at the assessment: the ones that can be trained. */
export function trainable(content: CourseContent, attempts: readonly Attempt[]): string[] {
  const { toTeach } = teaching(content, attempts)
  return [...courseProgress(content, attempts)].flatMap(([id, p]) => (p.state !== 'unseen' && !toTeach({ id, ...p }) ? [id] : []))
}

/**
 * A training asked for by the learner, on some skills: the least sure first, mixed, never a step that was not taught.
 * Its answers are reviews like the others.
 */
export function trainingSession(content: CourseContent, attempts: readonly Attempt[], skillIds: readonly string[]): Activity[] {
  const progress = courseProgress(content, attempts)
  const met = new Set(trainable(content, attempts))
  const done = taught(content, attempts)
  const typeOf = new Map(content.lessons.flatMap((l) => l.steps.map((s) => [key(l.id, s.id), s.type] as const)))
  const rank = (id: string) => (progress.get(id)!.state === 'mastered' ? 2 : progress.get(id)!.missed ? 0 : 1)
  const queues = skillIds
    .filter((id) => met.has(id))
    .toSorted((a, b) => rank(a) - rank(b) || progress.get(a)!.lastDay!.localeCompare(progress.get(b)!.lastDay!))
    .map((id) => {
      const passed = isPassed(content, attempts, id)
      return { id, steps: review(content, attempts, id, (k) => passed || done.has(k), SIZE) }
    })
  const session: Activity[] = []
  let left = SIZE
  for (let round = 0; round < SIZE; round++)
    for (const { id, steps } of queues) {
      const step = steps[round]
      if (!step || left <= 0) continue
      session.push({ type: 'review', skillId: id, steps: [step], reason: { kind: 'training' } })
      left -= LONG_TYPES.has(typeOf.get(key(step.lessonId, step.stepId))!) ? LONG : 1
    }
  return session
}

/**
 * Exercises of one type already done in a lesson, the ones done longest ago first. `size`: how many at most.
 * A sentence to say can wait in a lesson already done: never said, it comes first.
 */
export function trainingByType(content: CourseContent, attempts: readonly Attempt[], type: Step['type'], size: number): Activity[] {
  const last = new Map<string, number>()
  for (const a of attemptsOf(attempts, content.course.id)) if (a.source !== 'placement') last.set(key(a.lessonId, a.stepId), Date.parse(a.at))
  const done = taught(content, attempts)
  const waits = (lessonId: string) => type === 'speaking' && neededSteps(content.lessons.find((l) => l.id === lessonId)!).every((s) => done.has(key(lessonId, s.id)))
  return content.course.skills
    .flatMap((s) => s.lessons.flatMap((id) => (content.lessons.find((l) => l.id === id)?.steps ?? []).map((step) => ({ skillId: s.id, lessonId: id, step }))))
    .filter(({ lessonId, step }) => step.type === type && (last.has(key(lessonId, step.id)) || waits(lessonId)))
    .toSorted((a, b) => (last.get(key(a.lessonId, a.step.id)) ?? 0) - (last.get(key(b.lessonId, b.step.id)) ?? 0))
    .slice(0, size)
    .map(({ skillId, lessonId, step }) => ({ type: 'review', skillId, steps: [{ lessonId, stepId: step.id }], reason: { kind: 'training' } }))
}

/** Dialogues played to the end in a lesson, in the order of the path. They can be said aloud again: nothing is asked, so nothing is counted. */
export function finishedDialogues(content: CourseContent, attempts: readonly Attempt[]): { chapter: Chapter; lessonId: string; stepId: string }[] {
  /* An answer is right only once the last reply is found. */
  const done = new Set(attemptsOf(attempts, content.course.id).filter((a) => a.source !== 'placement' && a.correct).map((a) => key(a.lessonId, a.stepId)))
  return chaptersOf(content).flatMap((chapter) =>
    chapter.skills
      .flatMap((id) => lessonsOf(content, id))
      .flatMap((l) => l.steps.flatMap((s) => (s.type === 'dialogue' && done.has(key(l.id, s.id)) ? [{ chapter, lessonId: l.id, stepId: s.id }] : []))),
  )
}
