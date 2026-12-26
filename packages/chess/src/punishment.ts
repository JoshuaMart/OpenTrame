import type { Chess, Square } from 'chess.js'

export interface BoardMove {
  from: Square
  to: Square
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
