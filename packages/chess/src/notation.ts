import { Chess, type Move } from 'chess.js'

const FRENCH: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'F', N: 'C' }

/** One pass: R means rook in English and king in French. */
export const frenchSan = (san: string) => san.replace(/[KQRBN]/g, (letter) => FRENCH[letter] ?? letter)

export const toUci = (m: Pick<Move, 'from' | 'to' | 'promotion'>) => `${m.from}${m.to}${m.promotion ?? ''}`

/** Plays a UCI move. Returns null if it is illegal, and leaves the game unchanged. */
export function playUci(game: Chess, uci: string): Move | null {
  const move = game.moves({ verbose: true }).find((m) => toUci(m) === uci)
  return move ? game.move(move) : null
}

/** « De8+ Txe8 » from a position. Stops at the first illegal move. */
export function frenchLine(fen: string, moves: readonly string[]): string {
  const game = new Chess(fen)
  const out: string[] = []
  for (const uci of moves) {
    const move = playUci(game, uci)
    if (!move) break
    out.push(frenchSan(move.san))
  }
  return out.join(' ')
}
