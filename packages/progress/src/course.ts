import { isExercise, type Course, type Lesson } from '@opentrame/schema'
import { dayNumber, dayOf, type Attempt } from './attempt.ts'
import { PASS } from './placement.ts'
import { skillProgress, type SkillProgress } from './state.ts'

export interface CourseContent {
  course: Course
  lessons: Lesson[]
}

const REVIEW_SIZE = 3
const STREAK_TODAY = 3

export type Reason =
  | { kind: 'due'; lastDay: string }
  | { kind: 'unfinished' }
  | { kind: 'nextLesson' }
  | { kind: 'placed' }
  | { kind: 'fragile' }
  | { kind: 'start' }
  | { kind: 'focus' }
  | { kind: 'prepares'; skillId: string }
  | { kind: 'next' }
  | { kind: 'practice'; due: string }

export interface Activity {
  type: 'lesson' | 'review'
  skillId: string
  /** Steps to show, in order. */
  steps: { lessonId: string; stepId: string }[]
  reason: Reason
}

export const attemptsOf = (attempts: readonly Attempt[], courseId: string) => attempts.filter((a) => a.courseId === courseId)

export function courseProgress({ course }: CourseContent, attempts: readonly Attempt[]): Map<string, SkillProgress> {
  const own = attemptsOf(attempts, course.id)
  return new Map(course.skills.map((s) => [s.id, skillProgress(own.filter((a) => a.skillId === s.id))]))
}

const lessonsOf = ({ course, lessons }: CourseContent, skillId: string) =>
  course.skills.find((s) => s.id === skillId)?.lessons.flatMap((id) => lessons.find((l) => l.id === id) ?? []) ?? []

const key = (lessonId: string, stepId: string) => `${lessonId}/${stepId}`

/** Steps still to do in a lesson. The explanations before the next exercise are shown again. */
function remainingSteps(lesson: Lesson, done: ReadonlySet<string>) {
  const next = lesson.steps.findIndex((s) => isExercise(s) && !done.has(key(lesson.id, s.id)))
  if (next < 0) return []
  let from = next
  while (from > 0 && !isExercise(lesson.steps[from - 1]!)) from--
  return lesson.steps.slice(from).filter((s) => !isExercise(s) || !done.has(key(lesson.id, s.id)))
}

/** Exercises of a skill, the ones answered longest ago first. */
function review(content: CourseContent, attempts: readonly Attempt[], skillId: string, keep = (_key: string) => true): Activity['steps'] {
  const last = new Map<string, number>()
  for (const a of attemptsOf(attempts, content.course.id)) last.set(key(a.lessonId, a.stepId), Date.parse(a.at))
  return lessonsOf(content, skillId)
    .flatMap((l) => l.steps.filter(isExercise).map((s) => ({ lessonId: l.id, stepId: s.id })))
    .filter((s) => keep(key(s.lessonId, s.stepId)))
    .toSorted((a, b) => (last.get(key(a.lessonId, a.stepId)) ?? 0) - (last.get(key(b.lessonId, b.stepId)) ?? 0))
    .slice(0, REVIEW_SIZE)
}

/** Exercises met with their explanations. An assessment question teaches nothing: its lesson is still to do. */
const taught = ({ course }: CourseContent, attempts: readonly Attempt[]) =>
  new Set(attemptsOf(attempts, course.id).filter((a) => a.source !== 'placement').map((a) => key(a.lessonId, a.stepId)))

/** What to do for one skill, when the learner chooses it. Null if it has no lesson. */
export function activityFor(content: CourseContent, attempts: readonly Attempt[], skillId: string, reason: Reason): Activity | null {
  const done = taught(content, attempts)
  for (const lesson of lessonsOf(content, skillId)) {
    const steps = remainingSteps(lesson, done)
    if (steps.length) return { type: 'lesson', skillId, steps: steps.map((s) => ({ lessonId: lesson.id, stepId: s.id })), reason }
  }
  const steps = review(content, attempts, skillId)
  return steps.length ? { type: 'review', skillId, steps, reason } : null
}

/**
 * The next thing to do, and why. `start` is the skill chosen by the learner: earlier skills come last.
 * `focus` lists the themes chosen by the learner: after the reviews of the day, they come before the rest.
 * A new skill they need comes just before them. One level only, or a theme would bring half of the course.
 */
export function nextActivity(content: CourseContent, attempts: readonly Attempt[], today: string, start?: string, focus: readonly string[] = []): Activity | null {
  const { course } = content
  const progress = courseProgress(content, attempts)
  const skills = course.skills.filter((s) => lessonsOf(content, s.id).length > 0).map((s) => ({ id: s.id, hard: focus.includes(s.theme), requires: s.requires, ...progress.get(s.id)! }))
  const from = Math.max(0, skills.findIndex((s) => s.id === start))
  const ordered = [...skills.slice(from), ...skills.slice(0, from)]
  const oldest = (a: SkillProgress, b: SkillProgress) => dayNumber(a.lastDay!) - dayNumber(b.lastDay!)

  const answered = new Set(attemptsOf(attempts, course.id).map((a) => key(a.lessonId, a.stepId)))
  const learnt = taught(content, attempts)
  const hasStarted = (lesson: Lesson) => lesson.steps.some((s) => learnt.has(key(lesson.id, s.id)))
  for (const due of ordered.filter((s) => s.due !== null && s.due <= today).toSorted(oldest)) {
    /* Failed at the assessment and never taught: the lesson comes first. */
    if (due.streak === 0 && !lessonsOf(content, due.id).some(hasStarted)) return activityFor(content, attempts, due.id, { kind: 'placed' })
    const steps = review(content, attempts, due.id, (id) => answered.has(id))
    /* Empty if the course no longer has these exercises. */
    if (steps.length) return { type: 'review', skillId: due.id, steps, reason: { kind: 'due', lastDay: due.lastDay! } }
  }

  const seen = ordered.filter((s) => s.state !== 'unseen')
  const passed = (id: string) => attemptsOf(attempts, course.id).some((a) => a.skillId === id && a.source === 'placement')
  /* For each skill needed by a chosen theme, the first skill that needs it. */
  const prepares = new Map<string, string>()
  const chosen = skills.filter((s) => s.hard).flatMap((s) => {
    const needed = skills.filter((o) => !o.hard && o.state === 'unseen' && s.requires.includes(o.id) && !prepares.has(o.id))
    for (const o of needed) prepares.set(o.id, s.id)
    return [...needed, s]
  })
  for (const group of [chosen, ordered.filter((s) => !chosen.includes(s))]) {
    const met = group.filter((s) => s.state !== 'unseen')
    /* A skill passed at the assessment has no lesson started: its lessons stay optional. */
    for (const s of met.filter((s) => lessonsOf(content, s.id).some(hasStarted))) {
      const activity = activityFor(content, attempts, s.id, { kind: 'unfinished' })
      if (activity?.type !== 'lesson') continue
      const lesson = lessonsOf(content, s.id).find((l) => l.id === activity.steps[0]!.lessonId)!
      return hasStarted(lesson) ? activity : { ...activity, reason: { kind: 'nextLesson' } }
    }
    /* Three right answers today are enough: the rest of the way is another day. */
    const weak = met.filter((s) => s.state === 'fragile' && s.streak < (passed(s.id) ? PASS : STREAK_TODAY)).toSorted(oldest)[0]
    if (weak) return activityFor(content, attempts, weak.id, { kind: lessonsOf(content, weak.id).some(hasStarted) ? 'fragile' : 'placed' })

    const unseen = group.find((s) => s.state === 'unseen')
    if (unseen) {
      const target = prepares.get(unseen.id)
      return activityFor(content, attempts, unseen.id, target ? { kind: 'prepares', skillId: target } : { kind: unseen.hard ? 'focus' : seen.length ? 'next' : 'start' })
    }
  }

  const soonest = seen.toSorted((a, b) => dayNumber(a.due!) - dayNumber(b.due!))[0]
  return soonest ? activityFor(content, attempts, soonest.id, { kind: 'practice', due: soonest.due! }) : null
}

/** Mastered skills at the end of each day with answers. It can go down. */
export function masteredHistory(content: CourseContent, attempts: readonly Attempt[]): { day: string; mastered: number }[] {
  const own = attemptsOf(attempts, content.course.id)
  const days = [...new Set(own.map((a) => dayOf(a.at)))].sort()
  return days.map((day) => ({
    day,
    mastered: [...courseProgress(content, own.filter((a) => dayOf(a.at) <= day)).values()].filter((s) => s.state === 'mastered').length,
  }))
}
