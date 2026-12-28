import { isExercise, isScored, neededSteps, type Course, type Lesson, type Level, type Problem } from '@opentrame/schema'
import { dayNumber, dayOf, type Attempt } from './attempt.ts'
import { chapterOf, chaptersOf, type Chapter } from './chapters.ts'
import { checkpointSession } from './path.ts'
import { PASS } from './placement.ts'
import { skillProgress, type SkillProgress } from './state.ts'

export interface CourseContent {
  course: Course
  lessons: Lesson[]
  /** Skills that have no lesson yet, by level. They are not in `course`. */
  planned?: Partial<Record<Level, number>>
  /** Positions to solve alone, next to the lessons. */
  problems?: readonly Problem[]
}

const REVIEW_SIZE = 3
const STREAK_TODAY = 3
/** A session starts with a few exercises already seen, never more: something new must follow. */
const DUE_SKILLS = 2
const DUE_EXERCISES = 2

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
  /** The mixed review that ends a chapter, or a whole stage. */
  | { kind: 'checkpoint'; chapter: string; stage: boolean }
  /** The learner asked to train, on a theme or a type of exercise. */
  | { kind: 'training' }
  /** The learner touched this lesson. */
  | { kind: 'chosen' }

export interface Activity {
  type: 'lesson' | 'review'
  skillId: string
  /** Steps to show, in order. */
  steps: { lessonId: string; stepId: string }[]
  reason: Reason
}

/** Answers that count for the skills. Problems have their own calculation: they never make a skill mastered, nor fragile. */
export const attemptsOf = (attempts: readonly Attempt[], courseId: string) => attempts.filter((a) => a.courseId === courseId && a.source !== 'problem')

/** Sentences said again outside their lesson. Nothing was asked: a review that is due must stay due. */
export function isRepeated({ lessons }: CourseContent): (a: Attempt) => boolean {
  const spoken = new Set(lessons.flatMap((l) => l.steps.filter((s) => s.type === 'speaking').map((s) => key(l.id, s.id))))
  return (a) => a.source === 'review' && spoken.has(key(a.lessonId, a.stepId))
}

export function courseProgress(content: CourseContent, attempts: readonly Attempt[]): Map<string, SkillProgress> {
  const { course } = content
  const repeated = isRepeated(content)
  const own = attemptsOf(attempts, course.id).filter((a) => !repeated(a))
  return new Map(course.skills.map((s) => [s.id, skillProgress(own.filter((a) => a.skillId === s.id))]))
}

const read = ({ course, lessons }: CourseContent, skillId: string, list: 'lessons' | 'practice') =>
  (course.skills.find((s) => s.id === skillId)?.[list] ?? []).flatMap((id) => lessons.find((l) => l.id === id) ?? [])
/** The lessons of the path. */
export const lessonsOf = (content: CourseContent, skillId: string) => read(content, skillId, 'lessons')
/** Exercises for the reviews only. */
const practiceOf = (content: CourseContent, skillId: string) => read(content, skillId, 'practice')

export const key = (lessonId: string, stepId: string) => `${lessonId}/${stepId}`

/** Steps still to do in a lesson. The explanations before the next exercise are shown again. */
function remainingSteps(lesson: Lesson, done: ReadonlySet<string>) {
  const needed = new Set(neededSteps(lesson))
  const next = lesson.steps.findIndex((s) => needed.has(s) && !done.has(key(lesson.id, s.id)))
  if (next < 0) return []
  let from = next
  while (from > 0 && !isExercise(lesson.steps[from - 1]!)) from--
  return lesson.steps.slice(from).filter((s) => !isExercise(s) || !done.has(key(lesson.id, s.id)))
}

/** Every lesson was done, or the skill was passed at the assessment: other sentences than the ones of the lessons are fair. */
function isLearnt(content: CourseContent, attempts: readonly Attempt[], skillId: string): boolean {
  const done = taught(content, attempts)
  return isPassed(content, attempts, skillId) || lessonsOf(content, skillId).every((l) => neededSteps(l).every((s) => done.has(key(l.id, s.id))))
}

/** Exercises of a skill, the ones answered longest ago first, so new sentences before known ones. `keep` chooses among the ones of the lessons. */
export function review(content: CourseContent, attempts: readonly Attempt[], skillId: string, keep = (_key: string) => true, size = REVIEW_SIZE): Activity['steps'] {
  const last = new Map<string, number>()
  for (const a of attemptsOf(attempts, content.course.id)) last.set(key(a.lessonId, a.stepId), Date.parse(a.at))
  const exercises = (lessons: Lesson[]) => lessons.flatMap((l) => l.steps.filter(isScored).map((s) => ({ lessonId: l.id, stepId: s.id })))
  return exercises(lessonsOf(content, skillId))
    .filter((s) => keep(key(s.lessonId, s.stepId)))
    .concat(isLearnt(content, attempts, skillId) ? exercises(practiceOf(content, skillId)) : [])
    .toSorted((a, b) => (last.get(key(a.lessonId, a.stepId)) ?? 0) - (last.get(key(b.lessonId, b.stepId)) ?? 0))
    .slice(0, size)
}

/** Exercises met with their explanations. An assessment question teaches nothing: its lesson is still to do. */
export const taught = ({ course }: CourseContent, attempts: readonly Attempt[]) =>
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

/** Passed at the assessment and never taught since: its lessons stay optional. */
export function isPassed(content: CourseContent, attempts: readonly Attempt[], skillId: string): boolean {
  const own = attemptsOf(attempts, content.course.id).filter((a) => a.skillId === skillId)
  return own.some((a) => a.source === 'placement') && !own.some((a) => a.source === 'lesson') && skillProgress(own).streak >= PASS
}

/** One lesson chosen by the learner: what is left to do in it, or its exercises again. */
export function lessonActivity(content: CourseContent, attempts: readonly Attempt[], lessonId: string): Activity | null {
  const skill = content.course.skills.find((s) => s.lessons.includes(lessonId))
  const lesson = content.lessons.find((l) => l.id === lessonId)
  if (!skill || !lesson) return null
  const left = remainingSteps(lesson, taught(content, attempts))
  const steps = left.length ? left : lesson.steps.filter(isExercise)
  return { type: left.length ? 'lesson' : 'review', skillId: skill.id, steps: steps.map((s) => ({ lessonId, stepId: s.id })), reason: { kind: 'chosen' } }
}

export interface Choices {
  /** Skill advised by the assessment, or the first one. Its chapter comes first, and the ones before it last. */
  start?: string | undefined
  /** Themes chosen by the learner: they come before the course. */
  focus?: readonly string[] | undefined
  /** A skill of the chapter chosen last by the learner. It comes before everything new. */
  chapter?: string | undefined
}

export function teaching(content: CourseContent, attempts: readonly Attempt[]) {
  const learnt = taught(content, attempts)
  const hasStarted = (lesson: Lesson) => lesson.steps.some((s) => learnt.has(key(lesson.id, s.id)))
  /* Failed at the assessment and never taught: the lesson comes first, not a review. */
  const toTeach = (s: { id: string; streak: number }) => s.streak === 0 && !lessonsOf(content, s.id).some(hasStarted)
  return { hasStarted, toTeach }
}

/** What comes back today, the oldest first: a few exercises already seen, or new sentences on a rule already learnt. */
export function dueReviews(content: CourseContent, attempts: readonly Attempt[], today: string): Activity[] {
  const answered = new Set(attemptsOf(attempts, content.course.id).map((a) => key(a.lessonId, a.stepId)))
  const { toTeach } = teaching(content, attempts)
  return [...courseProgress(content, attempts)]
    .map(([id, p]) => ({ id, ...p }))
    .filter((s) => s.state !== 'unseen' && s.due! <= today && !toTeach(s))
    .toSorted((a, b) => dayNumber(a.lastDay!) - dayNumber(b.lastDay!))
    .flatMap((s): Activity[] => {
      const steps = review(content, attempts, s.id, (id) => answered.has(id), DUE_EXERCISES)
      /* Empty if the course no longer has these exercises. */
      return steps.length ? [{ type: 'review', skillId: s.id, steps, reason: { kind: 'due', lastDay: s.lastDay! } }] : []
    })
    .slice(0, DUE_SKILLS)
}

/**
 * What to do now, and why: a few reviews that are due, then one lesson. After the last lesson of a chapter, its mixed review.
 * Empty if the course has no lesson.
 * Reviews never fill a session: with short lessons, they would hide the course behind what is already known.
 */
export function nextSession(content: CourseContent, attempts: readonly Attempt[], today: string, { start, focus = [], chapter }: Choices = {}): Activity[] {
  const { course } = content
  const progress = courseProgress(content, attempts)
  const skills = course.skills.filter((s) => lessonsOf(content, s.id).length > 0).map((s) => ({ id: s.id, hard: focus.includes(s.theme), requires: s.requires, ...progress.get(s.id)! }))
  type Skill = (typeof skills)[number]
  const oldest = (a: Skill, b: Skill) => dayNumber(a.lastDay!) - dayNumber(b.lastDay!)
  const seen = skills.filter((s) => s.state !== 'unseen')

  const { hasStarted, toTeach } = teaching(content, attempts)
  const reviews = dueReviews(content, attempts, today)
  /* For each skill needed by a chosen theme, the first skill that needs it. One level only, or a theme would bring half of the course. */
  const prepares = new Map<string, string>()
  const chosen = skills.filter((s) => s.hard).flatMap((s) => {
    const needed = skills.filter((o) => !o.hard && o.state === 'unseen' && s.requires.includes(o.id) && !prepares.has(o.id))
    for (const o of needed) prepares.set(o.id, s.id)
    return [...needed, s]
  })
  /* The rest follows the chapters, from the one of the start. Inside it, the order stays: a dialogue needs its rules. */
  const chapters = chaptersOf(content)
  /* No start chosen: from the stage of the first lesson done. Lessons added before it later must not send the learner back to the rules. */
  const first = start === undefined && course.stages ? attemptsOf(attempts, course.id).toSorted((a, b) => Date.parse(a.at) - Date.parse(b.at))[0] : undefined
  const begun = first && chapterOf(content, first.skillId)?.level
  const from = Math.max(0, chapters.findIndex((c) => (begun ? c.level === begun : start !== undefined && c.skills.includes(start))))
  const now = chapter === undefined ? undefined : chapterOf(content, chapter)
  const current = now?.skills ?? []
  /** The lessons of a chapter, then its review. */
  const all = (c: Chapter) => [...c.skills, c]
  const order = [...(now ? all(now) : []), ...chosen.map((s) => s.id), ...[...chapters.slice(from), ...chapters.slice(0, from)].flatMap(all)]

  for (const id of order) {
    if (typeof id !== 'string') {
      const mixed = checkpointSession(content, attempts, id.id)
      if (mixed.length) return mixed
      continue
    }
    const s = skills.find((o) => o.id === id)
    if (!s || isPassed(content, attempts, id)) continue
    const lesson = activityFor(content, attempts, id, { kind: 'next' })
    if (lesson?.type !== 'lesson') continue
    const target = prepares.get(id)
    const reason: Reason =
      s.state !== 'unseen'
        ? { kind: toTeach(s) ? 'placed' : hasStarted(content.lessons.find((l) => l.id === lesson.steps[0]!.lessonId)!) ? 'unfinished' : 'nextLesson' }
        : current.includes(id)
          ? { kind: seen.length ? 'next' : 'start' }
          : target
            ? { kind: 'prepares', skillId: target }
            : { kind: s.hard ? 'focus' : seen.length ? 'next' : 'start' }
    return [...reviews, { ...lesson, reason }]
  }
  if (reviews.length) return reviews

  /* Everything was taught. Three right answers today are enough: the rest of the way is another day. */
  const weak = seen.filter((s) => s.state === 'fragile' && !isPassed(content, attempts, s.id) && s.streak < STREAK_TODAY).toSorted(oldest)[0]
  const soonest = seen.toSorted((a, b) => dayNumber(a.due!) - dayNumber(b.due!))[0]
  const last = weak
    ? activityFor(content, attempts, weak.id, { kind: 'fragile' })
    : soonest && activityFor(content, attempts, soonest.id, { kind: 'practice', due: soonest.due! })
  return last ? [last] : []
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
