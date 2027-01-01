import { isExercise, isScored, neededSteps, type Assessment, type Course, type Lesson, type Level, type Problem, type StepOf } from '@opentrame/schema'
import { dayNumber, dayOf, groupBy, isTest, type Attempt } from './attempt.ts'
import { chapterOf, chaptersOf, type Chapter } from './chapters.ts'
import { perAnswers, perContent } from './memo.ts'
import { checkpointSession } from './path.ts'
import { PASS } from './placement.ts'
import { skillProgress, type SkillProgress } from './state.ts'
import { dueWords, leastSure, wordProgress } from './words.ts'

export interface CourseContent {
  course: Course
  lessons: Lesson[]
  /** Skills that have no lesson yet, by level. They are not in `course`. */
  planned?: Partial<Record<Level, number>>
  /** Positions to solve alone, next to the lessons. */
  problems?: readonly Problem[]
  /** Questions that are in no lesson, to check a whole level. */
  assessments?: readonly Assessment[]
}

const REVIEW_SIZE = 3
const STREAK_TODAY = 3
/** A session starts with a few exercises already seen: something new must follow. */
const DUE_SKILLS = 2
const DUE_EXERCISES = 2
/** A few words alone are short. They join the two skills while the reviews ask this many questions at most, or late words would wait for weeks. */
const DUE_QUESTIONS = 8
/** Once a review has waited for a week, more of them come before the lesson. In a long course, two skills a session are fewer than what comes back. */
const LATE = { days: 7, skills: 4, questions: 16 }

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
  steps: { lessonId: string; stepId: string; /** In a review of a list, the words to ask. Absent: all of them. */ words?: string[] }[]
  reason: Reason
}

/** Answers that count for the skills. Problems have their own calculation: they never make a skill mastered, nor fragile. */
export const attemptsOf = (attempts: readonly Attempt[], courseId: string) => attempts.filter((a) => a.courseId === courseId && a.source !== 'problem')

/** The same answers, by skill. */
const bySkill = perAnswers((content: CourseContent, attempts) => groupBy(attemptsOf(attempts, content.course.id), (a) => a.skillId))

/** Sentences said again outside their lesson. Nothing was asked: a review that is due must stay due. */
export const isRepeated = perContent(({ lessons }: CourseContent): ((a: Attempt) => boolean) => {
  const spoken = new Set(lessons.flatMap((l) => l.steps.filter((s) => s.type === 'speaking').map((s) => key(l.id, s.id))))
  return (a) => a.source === 'review' && spoken.has(key(a.lessonId, a.stepId))
})

export const courseProgress = perAnswers((content: CourseContent, attempts): ReadonlyMap<string, SkillProgress> =>
  new Map(content.course.skills.map((s) => [s.id, skillState(content, attempts, s.id).whole])))

interface SkillParts {
  /** Everything but the lists of words. */
  rest: SkillProgress
  /** The lists already met, by step, then each of their words. */
  lists: Map<string, Map<string, SkillProgress>>
}

function partsOfSkill(content: CourseContent, skillId: string, own: readonly Attempt[]): SkillParts {
  const byStep = groupBy(own, (a) => key(a.lessonId, a.stepId))
  /* A question of an assessment on one word counts for this word, if its list was met. */
  const onWord = new Set<Attempt>()
  const lists = new Map(
    [...lessonsOf(content, skillId), ...practiceOf(content, skillId)].flatMap((l) =>
      l.steps.flatMap((s) => {
        const id = key(l.id, s.id)
        if (s.type !== 'words' || !byStep.has(id)) return []
        const asked = own.filter((a) => a.source === 'assessment' && s.words.some((w) => a.words?.includes(w.text)))
        for (const a of asked) onWord.add(a)
        return [[id, wordProgress(s as StepOf<'words'>, [...byStep.get(id)!, ...asked])] as const]
      }),
    ),
  )
  return { rest: skillProgress(own.filter((a) => !lists.has(key(a.lessonId, a.stepId)) && !onWord.has(a))), lists }
}

/** A skill with words is as sure as its least sure part: each word, and the other exercises together. It comes back with the first one that is due, and its last day is the one of this part. */
function whole(own: readonly Attempt[], { rest, lists }: SkillParts): SkillProgress {
  const all = skillProgress(own)
  if (!lists.size) return all
  const parts = [...(rest.state === 'unseen' ? [] : [rest]), ...[...lists.values()].flatMap((words) => [...words.values()])]
  const first = parts.toSorted((a, b) => a.due!.localeCompare(b.due!) || a.lastDay!.localeCompare(b.lastDay!))[0]!
  return {
    ...all,
    state: parts.every((p) => p.state === 'mastered') ? 'mastered' : 'fragile',
    missed: parts.some((p) => p.missed),
    due: first.due,
    lastDay: first.lastDay,
  }
}

interface SkillState extends SkillParts {
  whole: SkillProgress
}

/** The last state of each skill, with the answers it comes from. */
const lastStates = perContent((_: CourseContent) => new Map<string, { own: readonly Attempt[]; state: SkillState }>())

/** An answer changes one skill: the others are not computed again. */
function skillState(content: CourseContent, attempts: readonly Attempt[], skillId: string): SkillState {
  const repeated = isRepeated(content)
  const own = (bySkill(content, attempts).get(skillId) ?? []).filter((a) => !repeated(a))
  const states = lastStates(content)
  const last = states.get(skillId)
  if (last && last.own.length === own.length && last.own.every((a, i) => a === own[i])) return last.state
  const parts = partsOfSkill(content, skillId, own)
  const state = { ...parts, whole: whole(own, parts) }
  states.set(skillId, { own, state })
  return state
}

/** Words have their own rule to be mastered. */
export const hasWords = (content: CourseContent, skillId: string) => lessonsOf(content, skillId).some((l) => l.steps.some((s) => s.type === 'words'))

/** The words of a skill whose last answer was wrong. */
export const missedWords = (content: CourseContent, attempts: readonly Attempt[], skillId: string): string[] =>
  [...skillState(content, attempts, skillId).lists.values()].flatMap((words) => [...words].flatMap(([w, p]) => (p.missed ? [w] : [])))

const lessonsBySkill = perContent(({ course, lessons }: CourseContent) => {
  const byId = new Map(lessons.map((l) => [l.id, l]))
  const read = (ids: readonly string[] = []) => ids.flatMap((id) => byId.get(id) ?? [])
  return new Map(course.skills.map((s) => [s.id, { lessons: read(s.lessons), practice: read(s.practice) }]))
})
/** The lessons of the path. */
export const lessonsOf = (content: CourseContent, skillId: string): readonly Lesson[] => lessonsBySkill(content).get(skillId)?.lessons ?? []
/** Exercises for the reviews only. */
const practiceOf = (content: CourseContent, skillId: string): readonly Lesson[] => lessonsBySkill(content).get(skillId)?.practice ?? []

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

/** When each exercise was answered last. */
const lastAnswers = perAnswers((content: CourseContent, attempts) => new Map(attemptsOf(attempts, content.course.id).map((a) => [key(a.lessonId, a.stepId), Date.parse(a.at)])))

/**
 * Exercises of a skill, the ones answered longest ago first, so new sentences before known ones. `keep` chooses among the ones of the lessons.
 * A list of words already met only asks some of them. `due`: what comes back on this day, and nothing else.
 */
export function review(content: CourseContent, attempts: readonly Attempt[], skillId: string, keep = (_key: string) => true, size = REVIEW_SIZE, due?: string): Activity['steps'] {
  const { rest, lists } = skillState(content, attempts, skillId)
  const restWaits = due !== undefined && lists.size > 0 && (rest.due === null || rest.due > due)
  const last = lastAnswers(content, attempts)
  const exercises = (lessons: readonly Lesson[]) => lessons.flatMap((l) => l.steps.filter(isScored).map((s) => ({ lessonId: l.id, stepId: s.id })))
  const practice = exercises(practiceOf(content, skillId))
  return exercises(lessonsOf(content, skillId))
    .filter((s) => keep(key(s.lessonId, s.stepId)))
    .concat(practice.length && isLearnt(content, attempts, skillId) ? practice : [])
    .toSorted((a, b) => (last.get(key(a.lessonId, a.stepId)) ?? 0) - (last.get(key(b.lessonId, b.stepId)) ?? 0))
    .flatMap((s): Activity['steps'] => {
      const list = lists.get(key(s.lessonId, s.stepId))
      if (!list) return restWaits ? [] : [s]
      const words = due === undefined ? leastSure(list) : dueWords(list, due)
      return words.length ? [{ ...s, words }] : []
    })
    .slice(0, size)
}

/** Exercises met with their explanations. An assessment question teaches nothing: its lesson is still to do. */
export const taught = perAnswers(({ course }: CourseContent, attempts): ReadonlySet<string> =>
  new Set(attemptsOf(attempts, course.id).filter((a) => !isTest(a)).map((a) => key(a.lessonId, a.stepId))))

/** The first lesson of a skill that is not done. Null if there is none. */
function lessonLeft(content: CourseContent, done: ReadonlySet<string>, skillId: string, reason: Reason): Activity | null {
  for (const lesson of lessonsOf(content, skillId)) {
    const steps = remainingSteps(lesson, done)
    if (steps.length) return { type: 'lesson', skillId, steps: steps.map((s) => ({ lessonId: lesson.id, stepId: s.id })), reason }
  }
  return null
}

/** What to do for one skill, when the learner chooses it. Null if it has no lesson. */
export function activityFor(content: CourseContent, attempts: readonly Attempt[], skillId: string, reason: Reason): Activity | null {
  const lesson = lessonLeft(content, taught(content, attempts), skillId, reason)
  if (lesson) return lesson
  const steps = review(content, attempts, skillId)
  return steps.length ? { type: 'review', skillId, steps, reason } : null
}

/** Passed at the assessment and never taught since: its lessons stay optional. */
export function isPassed(content: CourseContent, attempts: readonly Attempt[], skillId: string): boolean {
  const own = bySkill(content, attempts).get(skillId) ?? []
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

/**
 * What comes back today, the longest awaited first: a few exercises already seen, or new sentences on a rule already learnt.
 * Two skills, or four when the first one is late, then a few more if all they ask is some words.
 */
export function dueReviews(content: CourseContent, attempts: readonly Attempt[], today: string): Activity[] {
  const answered = lastAnswers(content, attempts)
  const { toTeach } = teaching(content, attempts)
  const due = [...courseProgress(content, attempts)]
    .map(([id, p]) => ({ id, ...p }))
    .filter((s) => s.state !== 'unseen' && s.due! <= today && !toTeach(s))
    .toSorted((a, b) => dayNumber(a.due!) - dayNumber(b.due!))
  const late = due.length > 0 && dayNumber(today) - dayNumber(due[0]!.due!) >= LATE.days
  const session: Activity[] = []
  let left = late ? LATE.questions : DUE_QUESTIONS
  for (const s of due) {
    if (session.length >= DUE_SKILLS && left <= 0) break
    const more = session.length >= (late ? LATE.skills : DUE_SKILLS)
    if (more && !hasWords(content, s.id)) continue
    const steps = review(content, attempts, s.id, (id) => answered.has(id), DUE_EXERCISES, today)
    const size = steps.reduce((n, step) => n + (step.words?.length ?? 1), 0)
    /* Empty if the course no longer has these exercises. */
    if (!steps.length || (more && (size > left || !steps.every((step) => step.words)))) continue
    session.push({ type: 'review', skillId: s.id, steps, reason: { kind: 'due', lastDay: s.lastDay! } })
    left -= size
  }
  return session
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
  const learnt = taught(content, attempts)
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
    const lesson = lessonLeft(content, learnt, id, { kind: 'next' })
    if (!lesson) continue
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
