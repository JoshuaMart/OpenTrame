import type { Color, PieceSymbol, Square } from 'chess.js'

export type Cell = { type: PieceSymbol; color: Color } | null
export interface Move {
  from: Square
  to: Square
}

const FILES = 'abcdefgh'
export const SQUARES = Array.from({ length: 64 }, (_, i) => `${FILES[i % 8]}${8 - Math.floor(i / 8)}` as Square)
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

const FRENCH: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'F', N: 'C' }
/** One pass: R means rook in English and king in French. */
export const frenchSan = (san: string) => san.replace(/[KQRBN]/g, (letter) => FRENCH[letter] ?? letter)
