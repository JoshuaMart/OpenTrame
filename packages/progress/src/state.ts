import { createEmptyCard, fsrs, Rating } from 'ts-fsrs'
import { counts, dayFromNumber, dayNumber, dayOf, type Attempt } from './attempt.ts'

export type SkillState = 'unseen' | 'fragile' | 'mastered'

const STREAK = 3
const DAYS = 2

export interface SkillProgress {
  state: SkillState
  /** Counted answers that are right, since the last wrong one. */
  streak: number
  /** The last counted answer is wrong. False when nothing counted yet, as after a listening read instead of heard. */
  missed: boolean
  /** Day of the next review. Null while the skill is unseen. */
  due: string | null
  lastDay: string | null
}

/* Without short-term steps, an interval is always a number of days. */
const scheduler = fsrs({ enable_short_term: false, enable_fuzz: false })

/** One review per day: the day is good only if every counted answer is right. */
function scheduledDay(counted: readonly Attempt[]): string {
  const days = new Map<string, boolean>()
  for (const a of counted) days.set(dayOf(a.at), (days.get(dayOf(a.at)) ?? true) && a.correct)
  let card = createEmptyCard(new Date(0))
  for (const [day, good] of days)
    card = scheduler.next(card, new Date(dayNumber(day) * 86_400_000), good ? Rating.Good : Rating.Again).card
  return card.due.toISOString().slice(0, 10)
}

export const byDate = (a: Attempt, b: Attempt) => Date.parse(a.at) - Date.parse(b.at)

/** State of one skill, or of one word, from its answers only. Changing a threshold needs no migration. */
export function skillProgress(attempts: readonly Attempt[], needed = STREAK): SkillProgress {
  if (!attempts.length) return { state: 'unseen', streak: 0, missed: false, due: null, lastDay: null }
  const sorted = attempts.toSorted(byDate)
  const lastDay = dayOf(sorted.at(-1)!.at)
  const counted = sorted.filter(counts)
  const lastWrong = counted.findLastIndex((a) => !a.correct)
  const streak = counted.length - 1 - lastWrong
  /* The days of the whole streak: the last three answers are often from one session, so from one day. */
  const days = new Set(counted.slice(lastWrong + 1).map((a) => dayOf(a.at)))
  const mastered = streak >= needed && days.size >= DAYS
  /* A fragile skill needs a success on another day: waiting longer than tomorrow would be useless. */
  const due = mastered ? scheduledDay(counted) : dayFromNumber(dayNumber(lastDay) + 1)
  return { state: mastered ? 'mastered' : 'fragile', streak, missed: lastWrong >= 0 && streak === 0, due, lastDay }
}
