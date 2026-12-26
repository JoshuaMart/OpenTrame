import { checkChess, frenchLine, playUci } from '@opentrame/chess'
import type { Lesson } from '@opentrame/schema'
import { Chess } from 'chess.js'
import { createInterface } from 'node:readline'
import { Readable } from 'node:stream'
import { createZstdDecompress } from 'node:zlib'
import { startEngine } from './engine.ts'

/*
 * node puzzles.ts <theme> [count] [max rating] [min pieces]
 * A theme can exclude others: hangingPiece,-mate
 * Lists Lichess puzzles (CC0) that pass our own checks, fewest pieces first.
 * The file is ordered by random id: its beginning is a fair sample, and the rest is never downloaded.
 */
const URL_ = 'https://database.lichess.org/lichess_db_puzzle.csv.zst'
const BYTES = 26_000_000
const [theme, count = '12', maxRating = '900', minPieces = '14'] = process.argv.slice(2)
if (!theme) {
  console.error('Indiquer un thème de Lichess : pnpm run courses:puzzles fork 12 900 14')
  process.exit(2)
}

const wanted = theme.split(',').filter((t) => !t.startsWith('-'))
const excluded = theme.split(',').filter((t) => t.startsWith('-')).map((t) => t.slice(1))
const suits = (themes: string[]) => wanted.every((t) => themes.includes(t)) && !excluded.some((t) => themes.includes(t))

interface Puzzle {
  id: string
  fen: string
  /** Solution, both sides, from the learner's first move. */
  moves: string[]
  rating: number
  themes: string[]
}

async function* read(): AsyncGenerator<Puzzle> {
  const response = await fetch(URL_, { headers: { range: `bytes=0-${BYTES}` } })
  if (response.status !== 206 || !response.body) throw new Error(`Lichess a répondu ${response.status}`)
  const text = createZstdDecompress()
  Readable.fromWeb(response.body).pipe(text)
  try {
    for await (const row of createInterface({ input: text })) {
      const [id, before, moves, rating, , popularity, plays, themes] = row.split(',')
      if (!id || !before || !moves || !themes || Number(rating) > Number(maxRating)) continue
      if (Number(popularity) < 90 || Number(plays) < 800 || !suits(themes.split(' '))) continue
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

const asLesson = (p: Puzzle): Lesson => ({
  schema: 1,
  id: 'puzzle',
  title: p.id,
  authors: [],
  ai: false,
  reviewers: [],
  steps: [
    {
      id: 'puzzle',
      type: 'chess-line',
      prompt: '',
      fen: p.fen,
      goal: p.themes.includes('mate') ? 'mate' : 'material',
      hints: [],
      moves: p.moves.flatMap((play, i) => (i % 2 ? [] : [{ play, mistakes: [], fallback: '', reply: p.moves[i + 1] }])),
      success: '',
    } as Lesson['steps'][number],
  ],
})

const pieces = (p: Puzzle) => p.fen.split(' ')[0]!.replace(/[^a-z]/gi, '').length
const found: Puzzle[] = []
for await (const p of read()) if (p.moves.length <= 3 && pieces(p) >= Number(minPieces)) found.push(p)
found.sort((a, b) => pieces(a) - pieces(b))

const engine = startEngine()
let shown = 0
try {
  for (const p of found) {
    if (shown >= Number(count)) break
    const issues = await checkChess(asLesson(p), (_path, message) => ({ message }) as never, engine.analyse)
    if (issues.length) continue
    shown++
    console.log(`\n${p.id}  classement ${p.rating}  ${pieces(p)} pièces  ${p.themes.join(' ')}`)
    console.log(`${p.fen}\n${p.moves.join(' ')}   ${frenchLine(p.fen, p.moves)}`)
  }
} finally {
  engine.stop()
}
console.log(`\n${shown} positions retenues, sur ${found.length} du thème « ${theme} ».`)
process.exit(0)
