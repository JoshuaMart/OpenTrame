import { z } from 'zod'

/**
 * A position to solve alone. Written by a program from the Lichess database (CC0), so it has no text:
 * `packages/chess` builds the sentences from facts it has checked.
 */
export const problemSchema = z.strictObject({
  /** Identifier on Lichess. With `-end`: only the last move of that puzzle. */
  id: z.string().min(1),
  skill: z.string().min(1),
  fen: z.string().min(1),
  /** Both sides, the learner first and last. */
  moves: z.array(z.string()).min(1).refine((m) => m.length % 2 === 1, 'la solution finit par un coup de l’élève'),
  goal: z.enum(['mate', 'material']),
  /** Rating of the puzzle. Not an Elo of a player. */
  difficulty: z.number().int(),
  /** The difficulty was guessed, not measured. */
  guessed: z.literal(true).optional(),
})
export const problemsSchema = z.array(problemSchema)
export type Problem = z.output<typeof problemSchema>
