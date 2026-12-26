import type { Cell } from '@opentrame/chess'
import type { PieceSymbol, Square } from 'chess.js'

/** From a8 to h1, as chess.js gives the board. */
export const SQUARES = Array.from({ length: 64 }, (_, i) => `${'abcdefgh'[i % 8]}${8 - Math.floor(i / 8)}` as Square)
export const indexOf = (square: Square) => SQUARES.indexOf(square)

const NAMES: Record<PieceSymbol, [name: string, feminine: boolean]> = {
  k: ['roi', false],
  q: ['dame', true],
  r: ['tour', true],
  b: ['fou', false],
  n: ['cavalier', false],
  p: ['pion', false],
}

export function pieceName({ type, color }: NonNullable<Cell>): string {
  const [name, feminine] = NAMES[type]
  return `${name} ${color === 'w' ? (feminine ? 'blanche' : 'blanc') : feminine ? 'noire' : 'noir'}`
}
