import { z } from 'zod'
import { dayOf } from './attempt.ts'

export const RATING_MIN = 100
export const RATING_MAX = 3500

/** A rating typed by the learner. It is never calculated, converted or fetched. */
export const ratingSchema = z.object({
  id: z.string().min(1),
  courseId: z.string(),
  value: z.int().min(RATING_MIN).max(RATING_MAX),
  site: z.enum(['chess.com', 'lichess', 'federation', 'other']),
  speed: z.enum(['rapid', 'blitz', 'bullet', 'classical']),
  at: z.iso.datetime({ offset: true }),
})
export type Rating = z.output<typeof ratingSchema>

export const sameSource = (a: Rating, b: Rating) => a.site === b.site && a.speed === b.speed

const ofCourse = (ratings: readonly Rating[], courseId: string) =>
  ratings.filter((r) => r.courseId === courseId).toSorted((a, b) => Date.parse(a.at) - Date.parse(b.at))

/**
 * Ratings that can be compared with the last one typed: same site and same speed.
 * Two sites do not use the same scale: joining them would draw progress that does not exist.
 */
export function ratingHistory(ratings: readonly Rating[], courseId: string): Rating[] {
  const all = ofCourse(ratings, courseId)
  const last = all.at(-1)
  return last ? all.filter((r) => sameSource(r, last)) : []
}

/** A second value for the same day and source is a correction. */
export const addRating = (ratings: readonly Rating[], added: Rating): Rating[] => [
  ...ratings.filter((r) => !(r.courseId === added.courseId && sameSource(r, added) && dayOf(r.at) === dayOf(added.at))),
  added,
]

/** Height on the line, from 0 to `target - start`. The number shown to the learner is never clamped. */
export const ratingOnLine = (value: number, { start, target }: { start: number; target: number }) =>
  Math.min(Math.max(value - start, 0), target - start)
