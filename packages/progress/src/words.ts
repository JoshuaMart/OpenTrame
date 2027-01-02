import type { StepOf } from '@libreanglais/schema'
import type { Attempt } from './attempt.ts'
import { byDate, skillProgress, type SkillProgress } from './state.ts'

/** A word is one small thing: two right answers in a row, on two days. */
const WORD_STREAK = 2
/** In a training, or the review of a chapter: the least sure words of a list are enough. */
const LEAST_SURE = 4

/** The word that was asked. An answer to a list is « word → answer ». */
export const wordOf = (a: { answer: string }) => a.answer.split(' → ')[0]!

/**
 * Progress of each word of a list, from the answers to this list. Nothing more is stored than what was asked.
 * A run is one time the list was done: its mistakes name their words, and once it is finished, the other words were right at the first try.
 * In a run that was stopped, nothing is known about them.
 * Empty if the list was never asked. A word never asked in a list already met comes back with it.
 */
export function wordProgress(step: StepOf<'words'>, attempts: readonly Attempt[]): Map<string, SkillProgress> {
  if (!attempts.length) return new Map()
  const all = step.words.map((w) => w.text)
  const sorted = attempts.toSorted(byDate)
  const runs: Attempt[][] = []
  for (const a of sorted) {
    if (a.retry && runs.length) runs.at(-1)!.push(a)
    else runs.push([a])
  }
  const answers = new Map<string, Attempt[]>(all.map((w) => [w, []]))
  for (const run of runs) {
    const first = run[0]!
    const missed = new Set(run.filter((a) => !a.correct).flatMap((a) => (a.source === 'assessment' ? a.words! : wordOf(a))))
    const finished = run.some((a) => a.correct)
    /* Before `words` was saved, a lesson or a review asked the whole list, and the quick test only a few words: one is known. */
    const asked = first.words ?? (first.source === 'placement' ? [wordOf(first)] : all)
    for (const w of asked) if (missed.has(w) || finished) answers.get(w)?.push({ ...first, correct: !missed.has(w), retry: false })
  }
  const met = skillProgress([{ ...sorted[0]!, assisted: true }])
  return new Map([...answers].map(([w, own]) => [w, own.length ? skillProgress(own, WORD_STREAK) : met]))
}

/** The words to ask in a review that is due. */
export const dueWords = (words: ReadonlyMap<string, SkillProgress>, today: string) => [...words].flatMap(([w, p]) => (p.due! <= today ? [w] : []))

const rank = (p: SkillProgress) => (p.state === 'mastered' ? 2 : p.missed ? 0 : 1)
/** The words to ask when nothing is due: the last mistakes, then what is not sure, then what was seen longest ago. */
export const leastSure = (words: ReadonlyMap<string, SkillProgress>) =>
  [...words].toSorted(([, a], [, b]) => rank(a) - rank(b) || a.lastDay!.localeCompare(b.lastDay!)).slice(0, LEAST_SURE).map(([w]) => w)
