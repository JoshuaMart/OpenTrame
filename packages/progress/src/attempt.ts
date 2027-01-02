export interface Attempt {
  id: string
  courseId: string
  skillId: string
  lessonId: string
  stepId: string
  answer: string
  correct: boolean
  /** A hint or the solution was shown. */
  assisted: boolean
  /** New try after the explanation. */
  retry: boolean
  /**
   * `assessment`: a question of its own, saved under the lesson that it checks.
   * `problem`: only in answers to the chess course, removed after the 0.3.0. They are kept, never shown.
   */
  source: 'lesson' | 'review' | 'placement' | 'problem' | 'assessment'
  /** In a list of words, the ones that were asked. Absent from old answers: see `wordProgress`. */
  words?: string[] | undefined
  /** In the first answer of an assessment, everything that was drawn: the rest of the try can be done later. */
  drawn?: { level: string; questions: string[] } | undefined
  /** ISO 8601 with the offset of the device: its first ten characters are the learner's own day. */
  at: string
}

/** An answer to a test. It shows what is known, but teaches nothing. */
export const isTest = (a: Attempt) => a.source === 'placement' || a.source === 'assessment'
export const counts = (a: Attempt) => !a.assisted && !a.retry
/** `Map.groupBy` is too recent for some phones. */
export function groupBy<T>(list: readonly T[], keyOf: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>()
  for (const item of list) {
    const own = groups.get(keyOf(item))
    if (own) own.push(item)
    else groups.set(keyOf(item), [item])
  }
  return groups
}
export const dayOf = (at: string) => at.slice(0, 10)

/** `toISOString` would give the UTC day: a session at midnight would change day. */
export function localIso(date: Date): string {
  const offset = -date.getTimezoneOffset()
  const pad = (n: number) => String(Math.trunc(Math.abs(n))).padStart(2, '0')
  const local = new Date(date.getTime() + offset * 60_000).toISOString().slice(0, 23)
  return `${local}${offset < 0 ? '-' : '+'}${pad(offset / 60)}:${pad(offset % 60)}`
}

/** Days are compared as calendar days, whatever the hour or the daylight saving time. */
export const dayNumber = (day: string) => Date.parse(`${day}T00:00:00Z`) / 86_400_000
export const dayFromNumber = (n: number) => new Date(n * 86_400_000).toISOString().slice(0, 10)
