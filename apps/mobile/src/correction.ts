import { frenchLine, judge, squaresOf, toBoardMove } from '@opentrame/chess'
import type { Step } from '@opentrame/schema'

export interface Correction {
  question: string
  /** The sentence to complete, in the language being learnt. */
  sentence?: string
  /** Null: « Je ne sais pas ». */
  given: string | null
  expected: string
  why: string
  /** The answers are in the language being learnt. */
  foreign: boolean
}

export const UNKNOWN = 'unknown'

/** What was asked, what was answered and why, from an answer that was saved. Null if the lesson has changed since. */
export function correctionOf(step: Step, answer: string): Correction | null {
  const given = answer === UNKNOWN ? null : answer
  if (step.type === 'gap-choice') {
    const right = step.options.find((o) => o.correct)!
    const chosen = given === null ? right : step.options.find((o) => o.text === given)
    if (!chosen) return null
    return { question: [step.context, step.translation].filter(Boolean).join(' '), sentence: `${step.before} ____ ${step.after}`.replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1').trim(), given, expected: right.text, why: chosen.feedback, foreign: true }
  }
  if (step.type === 'dialogue') {
    const replies = step.lines.flatMap((l) => (l.kind === 'reply' ? [l] : []))
    const line = given === null ? replies[0] : replies.findLast((l) => l.options.some((o) => o.text === given))
    if (!line) return null
    const right = line.options.find((o) => o.correct)!
    return { question: line.prompt, given, expected: right.text, why: (line.options.find((o) => o.text === given) ?? right).feedback, foreign: true }
  }
  if (step.type === 'words') {
    if (given === null) return { question: step.text, given, expected: step.words.map((w) => w.text).join(', '), why: 'La leçon présente ces mots, puis vous entraîne.', foreign: true }
    const [asked, said] = given.split(' → ')
    const word = step.words.find((w) => w.text === asked)
    const chosen = step.words.find((w) => w.text === said || w.translation === said)
    if (!word || !chosen) return null
    const foreign = chosen.text === said
    const why = [...new Set([word, chosen])].map((w) => `${w.text} : ${w.translation}.${w.note ? ` ${w.note}` : ''}`).join(' ')
    return { question: foreign ? word.translation : `Que veut dire ${word.text} ?`, given: said!, expected: foreign ? word.text : word.translation, why, foreign }
  }
  if (step.type === 'listening') {
    const right = step.options.find((o) => o.correct)!
    const chosen = given === null ? right : step.options.find((o) => o.text === given)
    if (!chosen) return null
    return { question: `${step.context} ${step.question}`, given, expected: right.text, why: `« ${step.text} » : ${step.translation} ${chosen.feedback}`, foreign: step.reply }
  }
  if (step.type === 'sounds') {
    const right = step.options.find((o) => o.correct)!
    const chosen = given === null ? right : step.options.find((o) => o.text === given)
    if (!chosen) return null
    return { question: step.question, given, expected: right.text, why: `« ${step.text} » : ${step.translation}. ${chosen.feedback}`, foreign: Boolean(right.translation) }
  }
  if (step.type === 'reading') {
    const asked = given === null ? step.questions[0] : step.questions.find((q) => q.options.some((o) => o.text === given))
    if (!asked) return null
    const right = asked.options.find((o) => o.correct)!
    const line = step.lines[asked.line - 1]!
    return { question: `${step.context} ${asked.question}`, given, expected: right.text, why: `« ${line.text} » : ${line.translation} ${(asked.options.find((o) => o.text === given) ?? right).feedback}`, foreign: false }
  }
  if (step.type === 'chess-squares') {
    const expected = squaresOf(step).join(' ')
    return { question: step.prompt, given, expected, why: given === expected ? step.success : step.hint, foreign: false }
  }
  if (step.type === 'chess-line') {
    const played = given?.split(' ') ?? []
    const last = played.at(-1)
    const line = step.moves.flatMap((m) => [m.play, ...(m.reply ? [m.reply] : [])])
    try {
      const outcome = last ? judge(step, (played.length - 1) / 2, played.slice(0, -1), toBoardMove(last)) : null
      return { question: step.prompt, given: given && frenchLine(step.fen, played), expected: frenchLine(step.fen, line), why: outcome?.kind === 'wrong' ? outcome.feedback : step.success, foreign: false }
    } catch {
      return null
    }
  }
  return null
}
