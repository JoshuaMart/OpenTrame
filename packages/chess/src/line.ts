import type { StepOf } from '@opentrame/schema'
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js'
import { frenchSan, playUci, toUci } from './notation.ts'

export type Cell = { type: PieceSymbol; color: Color } | null
export interface BoardMove {
  from: Square
  to: Square
}
type Line = StepOf<'chess-line'>

/** Position of an exercise. `moves` are those already played, both sides. */
export function position(fen: string, moves: readonly string[] = []) {
  const game = new Chess(fen)
  for (const uci of moves) if (!playUci(game, uci)) throw new Error(`Illegal move ${uci}`)
  return {
    turn: game.turn(),
    cells: game.board().flat() as Cell[],
    checked: game.inCheck() ? (game.findPiece({ type: 'k', color: game.turn() })[0] ?? null) : null,
    notation: game
      .history()
      .map(frenchSan)
      .map((san, i) => (i % 2 ? san : `${i / 2 + 1}. ${san}`))
      .join(' '),
    targetsFrom: (from: Square) => [...new Set(game.moves({ square: from, verbose: true }).map((m) => m.to))],
  }
}

export const toBoardMove = (uci: string): BoardMove => ({ from: uci.slice(0, 2) as Square, to: uci.slice(2, 4) as Square })

export type Outcome =
  | { kind: 'wrong'; move: string; feedback: string; punishment: BoardMove | null }
  | { kind: 'right'; move: string; reply: string | null; after: string | null; finished: boolean }

/** Judges the learner's move number `index`. A pawn that reaches the end becomes the piece of the solution, or a queen. */
export function judge(step: Line, index: number, played: readonly string[], move: BoardMove): Outcome {
  const expected = step.moves[index]!
  const game = new Chess(step.fen)
  for (const uci of played) playUci(game, uci)
  const candidates = game.moves({ verbose: true }).filter((m) => m.from === move.from && m.to === move.to).map(toUci)
  const uci = candidates.includes(expected.play) ? expected.play : (candidates.find((m) => m.endsWith('q')) ?? candidates[0])
  if (!uci) throw new Error(`Illegal move ${move.from}${move.to}`)
  if (uci === expected.play)
    return { kind: 'right', move: uci, reply: expected.reply ?? null, after: expected.after ?? null, finished: index === step.moves.length - 1 }
  playUci(game, uci)
  return {
    kind: 'wrong',
    move: uci,
    feedback: expected.mistakes.find((m) => m.moves.includes(uci))?.feedback ?? expected.fallback,
    punishment: punishment(game),
  }
}

const VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }

/**
 * A reply that is clearly good, to draw it: a mate, or a capture that wins material at once.
 * Null when there is none, rather than a doubtful one. No engine in the app.
 */
export function punishment(game: Chess): BoardMove | null {
  let best: { move: BoardMove; gain: number } | null = null
  for (const m of game.moves({ verbose: true })) {
    game.move(m)
    const mate = game.isCheckmate()
    const retaken = game.moves({ verbose: true }).some((r) => r.to === m.to)
    game.undo()
    if (mate) return { from: m.from, to: m.to }
    if (!m.captured) continue
    const gain = VALUES[m.captured] - (retaken ? VALUES[m.piece] : 0)
    if (gain > (best?.gain ?? 1)) best = { move: { from: m.from, to: m.to }, gain }
  }
  return best?.move ?? null
}
