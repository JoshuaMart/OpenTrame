import { z } from 'zod'
import type { Attempt } from './attempt.ts'
import { ratingSchema } from './rating.ts'

const attempt = z.object({
  id: z.string().min(1),
  courseId: z.string(),
  skillId: z.string(),
  lessonId: z.string(),
  stepId: z.string(),
  answer: z.string(),
  correct: z.boolean(),
  assisted: z.boolean(),
  retry: z.boolean(),
  source: z.enum(['lesson', 'review', 'placement', 'problem', 'assessment']),
  difficulty: z.number().optional(),
  words: z.array(z.string()).optional(),
  drawn: z.object({ level: z.string(), questions: z.array(z.string()) }).optional(),
  at: z.iso.datetime({ offset: true }),
})
const profile = z.object({
  followed: z.array(z.string()),
  active: z.string().nullable(),
  starts: z.record(z.string(), z.string()),
  /** Absent from the first files. */
  ratings: z.array(ratingSchema).default([]),
  /** Themes the learner finds hard, by course. */
  focus: z.record(z.string(), z.array(z.string())).default({}),
  /** A skill of the chapter chosen last, by course. */
  chapter: z.record(z.string(), z.string()).default({}),
  /** A sound after each answer. */
  sounds: z.boolean().default(true),
  /** Ask once a day if there is a new version of the app. */
  updates: z.boolean().default(true),
  /** The correction of pronunciation was offered in a lesson, or set. */
  coachOffered: z.boolean().default(false),
})
/** Version 2 has answers to problems, and version 3 answers to assessments, that an older app would refuse. */
const backup = z.object({ format: z.literal('opentrame-progress'), version: z.union([z.literal(1), z.literal(2), z.literal(3)]), attempts: z.array(attempt), profile })

export type Profile = z.output<typeof profile>

export const writeBackup = (attempts: readonly Attempt[], p: Profile) =>
  JSON.stringify({ format: 'opentrame-progress', version: 3, attempts: [...attempts], profile: p } satisfies z.input<typeof backup>, null, 1)

/** Null if the file is not a backup: nothing must be changed then. */
export function readBackup(text: string): { attempts: Attempt[]; profile: Profile } | null {
  try {
    return backup.parse(JSON.parse(text))
  } catch {
    return null
  }
}

/** Adds what is missing. The same file can be imported twice, and nothing on the device is lost. */
export function mergeBackup(
  here: { attempts: readonly Attempt[]; profile: Profile },
  file: { attempts: readonly Attempt[]; profile: Profile },
): { added: Attempt[]; profile: Profile } {
  const known = new Set(here.attempts.map((a) => a.id))
  const rated = new Set(here.profile.ratings.map((r) => r.id))
  const added = file.attempts.filter((a) => !known.has(a.id) && known.add(a.id))
  return {
    added,
    profile: {
      followed: [...new Set([...here.profile.followed, ...file.profile.followed])],
      active: here.profile.active ?? file.profile.active,
      starts: { ...file.profile.starts, ...here.profile.starts },
      focus: { ...file.profile.focus, ...here.profile.focus },
      chapter: { ...file.profile.chapter, ...here.profile.chapter },
      sounds: here.profile.sounds,
      updates: here.profile.updates,
      /* The key is not in the file: on a new phone, it is offered again. */
      coachOffered: here.profile.coachOffered,
      ratings: [...here.profile.ratings, ...file.profile.ratings.filter((r) => !rated.has(r.id))],
    },
  }
}

/** Courses that became a part of another one, with their new course. */
export const movedCourses = (courses: readonly { id: string; formerly: readonly string[] }[]): ReadonlyMap<string, string> =>
  new Map(courses.flatMap((c) => c.formerly.map((old) => [old, c.id] as const)))

/** The same progress, with the courses of today. What was chosen in the course that stays comes first. */
export function moveCourses<T extends { attempts: Attempt[]; profile: Profile }>(saved: T, moved: ReadonlyMap<string, string>): T {
  const now = (id: string) => moved.get(id) ?? id
  const p = saved.profile
  /* The old courses are read first, so that the one that stays replaces them. */
  const choices = <V>(all: Record<string, V>): Record<string, V> =>
    Object.fromEntries(Object.entries(all).toSorted(([a], [b]) => Number(moved.has(b)) - Number(moved.has(a))).map(([id, v]) => [now(id), v]))
  const focus: Record<string, string[]> = {}
  for (const [id, themes] of Object.entries(p.focus)) focus[now(id)] = [...new Set([...(focus[now(id)] ?? []), ...themes])]
  return {
    ...saved,
    attempts: saved.attempts.map((a) => (moved.has(a.courseId) ? { ...a, courseId: now(a.courseId) } : a)),
    profile: {
      ...p,
      followed: [...new Set(p.followed.map(now))],
      active: p.active && now(p.active),
      starts: choices(p.starts),
      chapter: choices(p.chapter),
      focus,
      ratings: p.ratings.map((r) => (moved.has(r.courseId) ? { ...r, courseId: now(r.courseId) } : r)),
    },
  }
}
