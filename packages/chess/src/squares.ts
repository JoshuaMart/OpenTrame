import type { StepOf } from '@opentrame/schema'
import { Chess, SQUARES, type Square } from 'chess.js'

/** The squares to touch, from the rules. In the order a8 to h1. */
export function squaresOf({ fen, ask, square, side }: StepOf<'chess-squares'>): Square[] {
  const game = new Chess(fen)
  if (ask === 'reach') {
    const to = new Set(game.moves({ square: square as Square, verbose: true }).map((m) => m.to))
    return SQUARES.filter((s) => to.has(s))
  }
  if (ask === 'defenders') {
    const from = game.attackers(square as Square, game.get(square as Square)!.color)
    return SQUARES.filter((s) => from.includes(s))
  }
  const other = side === 'w' ? 'b' : 'w'
  return SQUARES.filter((s) => {
    const piece = game.get(s)
    return piece?.color === side && piece?.type !== 'k' && game.attackers(s, other).length > 0 && game.attackers(s, side).length === 0
  })
}
