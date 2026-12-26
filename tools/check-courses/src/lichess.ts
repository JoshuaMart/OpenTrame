import { playUci } from '@opentrame/chess'
import { Chess } from 'chess.js'
import { createInterface } from 'node:readline'
import { Readable } from 'node:stream'
import { createZstdDecompress } from 'node:zlib'

/** The file is ordered by random id: its beginning is a fair sample, and the rest is never downloaded. */
const URL_ = 'https://database.lichess.org/lichess_db_puzzle.csv.zst'
const BYTES = 26_000_000

export interface Puzzle {
  id: string
  fen: string
  /** Solution, both sides, from the learner's first move. */
  moves: string[]
  rating: number
  themes: string[]
}

/** Puzzles that enough people solved and liked. Easy ones have fewer votes: strict limits would leave almost none. */
export async function* readPuzzles(limit: { max: number; popularity: number; plays: number; deviation: number }): AsyncGenerator<Puzzle> {
  const response = await fetch(URL_, { headers: { range: `bytes=0-${BYTES}` } })
  if (response.status !== 206 || !response.body) throw new Error(`Lichess a répondu ${response.status}`)
  const text = createZstdDecompress()
  Readable.fromWeb(response.body).pipe(text)
  try {
    for await (const row of createInterface({ input: text })) {
      const [id, before, moves, rating, deviation, popularity, plays, themes] = row.split(',')
      if (!id || !before || !moves || !themes || !(Number(rating) <= limit.max)) continue
      if (Number(popularity) < limit.popularity || Number(plays) < limit.plays || Number(deviation) > limit.deviation) continue
      /* The stored position comes before the opponent's move: play it first. */
      const [first, ...solution] = moves.split(' ')
      const game = new Chess(before)
      if (!playUci(game, first!)) continue
      yield { id, fen: game.fen(), moves: solution, rating: Number(rating), themes: themes.split(' ') }
    }
  } catch (e) {
    /* The file is cut on purpose: its end is not valid. */
    if ((e as { code?: string }).code !== 'Z_BUF_ERROR') throw e
  }
}
