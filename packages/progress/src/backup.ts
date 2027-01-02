import { z } from 'zod'
import type { Attempt } from './attempt.ts'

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
  words: z.array(z.string()).optional(),
  drawn: z.object({ level: z.string(), questions: z.array(z.string()) }).optional(),
  at: z.iso.datetime({ offset: true }),
})
const profile = z.object({
  followed: z.array(z.string()),
  active: z.string().nullable(),
  starts: z.record(z.string(), z.string()),
  /** Themes the learner finds hard, by course. Absent from the first files, like what follows. */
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
/** Version 2 has answers to chess problems, from the time of the chess course, and version 3 answers to assessments. An older app would refuse them. */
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
    },
  }
}
