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
  source: 'lesson' | 'review' | 'placement' | 'problem'
  /** Of the problem, when it was answered: the bank can change later. */
  difficulty?: number | undefined
  /** ISO 8601 with the offset of the device: its first ten characters are the learner's own day. */
  at: string
}

export const counts = (a: Attempt) => !a.assisted && !a.retry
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
