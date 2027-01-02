import type { Level } from '@libreanglais/schema'
import { attemptsOf, courseProgress, isPassed, isRepeated, key, lessonsOf, review, type Activity, type CourseContent } from './course.ts'
import { chaptersOf, chapterSteps, type Chapter } from './chapters.ts'
import { isTest, type Attempt } from './attempt.ts'

/** Chapters of one level, in order. A course without levels has one stage. */
export interface Stage {
  level: Level | null
  chapters: Chapter[]
}

export function stagesOf(content: CourseContent): Stage[] {
  const stages: Stage[] = []
  for (const chapter of chaptersOf(content)) {
    const last = stages.at(-1)
    if (last && last.level === chapter.level) last.chapters.push(chapter)
    else stages.push({ level: chapter.level, chapters: [chapter] })
  }
  return stages
}

/** Skills of a review: enough to mix several, never a second course. */
const MIXED = 3
const STAGE_SIZE = 10

/**
 * The mixed review that ends a chapter. The last chapter of a stage ends with the review of the whole stage instead.
 * `later`: lessons are still to do. `ready`: `skills` are still to review. `done`: they were, after the last lesson.
 */
export interface Checkpoint {
  chapter: string
  stage: boolean
  state: 'later' | 'ready' | 'done'
  /** Still to review, the least sure first. */
  skills: string[]
  /** Skills of the chapters before, when the chapter is too short to mix anything. */
  others: string[]
}

/** Nothing is stored: a skill counts as reviewed when it was, anywhere, after the last lesson. Null if there is nothing to mix. */
export function checkpointOf(content: CourseContent, attempts: readonly Attempt[], chapterId: string): Checkpoint | null {
  const all = chaptersOf(content)
  const at = all.findIndex((c) => c.id === chapterId)
  const chapter = all[at]
  if (!chapter) return null
  const stage = all[at + 1]?.level !== chapter.level
  const scope = stage ? all.filter((c) => c.level === chapter.level) : [chapter]
  const own = scope.flatMap((c) => c.skills)
  const before = all.slice(0, at).filter((c) => !scope.includes(c)).flatMap((c) => c.skills)
  if (own.length + before.length < 2) return null

  const base = { chapter: chapterId, stage, skills: [], others: [] }
  if (scope.some((c) => chapterSteps(content, attempts, c).some((s) => s.state === 'unseen'))) return { ...base, state: 'later' }

  /* A skill passed at the assessment was just asked. It comes back the next day, like any other. */
  const taught = own.filter((id) => !isPassed(content, attempts, id))
  const mine = attemptsOf(attempts, content.course.id).filter((a) => taught.includes(a.skillId) && !isTest(a))
  /** When the last exercise was done for the first time. A lesson done again later changes nothing. */
  const first = new Map<string, number>()
  const onPath = new Set(own.flatMap((id) => lessonsOf(content, id).map((l) => l.id)))
  /* A practice sentence met for the first time is a review, not a lesson: it must not open the checkpoint again. */
  const repeated = isRepeated(content)
  /* Nor a sentence said for the first time in a training. */
  for (const a of mine) if (onPath.has(a.lessonId) && !repeated(a)) first.set(key(a.lessonId, a.stepId), Math.min(first.get(key(a.lessonId, a.stepId)) ?? Infinity, Date.parse(a.at)))
  const since = Math.max(...first.values())
  const reviewed = new Set(mine.filter((a) => a.source === 'review' && !repeated(a) && Date.parse(a.at) > since).map((a) => a.skillId))
  const left = taught.filter((id) => !reviewed.has(id))
  if (!taught.length) return null
  const missing = Math.min(STAGE_SIZE, taught.length) - (taught.length - left.length)
  if (missing <= 0) return { ...base, state: 'done' }

  const progress = courseProgress(content, attempts)
  const others = taught.length < MIXED ? before.filter((id) => progress.get(id)!.state !== 'unseen').slice(taught.length - MIXED) : []
  if (taught.length + others.length < 2) return null
  const rank = (id: string) => (progress.get(id)!.state === 'fragile' ? 0 : 1)
  const skills = left.toSorted((a, b) => rank(a) - rank(b) || (progress.get(a)!.lastDay! < progress.get(b)!.lastDay! ? -1 : 1)).slice(0, missing)
  return { ...base, state: 'ready', skills, others }
}

/** The exercises of a review that is ready, mixed: never the same skill twice in a row if there is another one. */
export function checkpointSession(content: CourseContent, attempts: readonly Attempt[], chapterId: string): Activity[] {
  const checkpoint = checkpointOf(content, attempts, chapterId)
  if (checkpoint?.state !== 'ready') return []
  const { skills, others, stage } = checkpoint
  const rounds = skills.length + others.length <= MIXED ? 2 : 1
  const steps = new Map([...others, ...skills].map((id) => [id, review(content, attempts, id, undefined, rounds)]))
  return Array.from({ length: rounds }, (_, i) => i).flatMap((i) =>
    [...steps].flatMap(([skillId, own]): Activity[] =>
      own[i] ? [{ type: 'review', skillId, steps: [own[i]], reason: { kind: 'checkpoint', chapter: chapterId, stage } }] : [],
    ),
  )
}
