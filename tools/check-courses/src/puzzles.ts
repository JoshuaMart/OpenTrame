import { checkChess, frenchLine } from '@opentrame/chess'
import type { Lesson } from '@opentrame/schema'
import { startEngine } from './engine.ts'
import { readPuzzles, type Puzzle } from './lichess.ts'

/*
 * node puzzles.ts <theme> [count] [max rating] [min pieces]
 * A theme can exclude others: hangingPiece,-mate
 * Lists Lichess puzzles (CC0) that pass our own checks, fewest pieces first.
 */
const [theme, count = '12', maxRating = '900', minPieces = '14'] = process.argv.slice(2)
if (!theme) {
  console.error('Indiquer un thème de Lichess : pnpm run courses:puzzles fork 12 900 14')
  process.exit(2)
}

const wanted = theme.split(',').filter((t) => !t.startsWith('-'))
const excluded = theme.split(',').filter((t) => t.startsWith('-')).map((t) => t.slice(1))
const suits = (themes: string[]) => wanted.every((t) => themes.includes(t)) && !excluded.some((t) => themes.includes(t))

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
      moves: p.moves.flatMap((play, i) => (i % 2 ? [] : [{ play, also: [], mistakes: [], fallback: '', reply: p.moves[i + 1] }])),
      success: '',
    } as Lesson['steps'][number],
  ],
})

const pieces = (p: Puzzle) => p.fen.split(' ')[0]!.replace(/[^a-z]/gi, '').length
const found: Puzzle[] = []
for await (const p of readPuzzles({ max: Number(maxRating), popularity: 80, plays: 300, deviation: 90 })) if (suits(p.themes) && p.moves.length <= 3 && pieces(p) >= Number(minPieces)) found.push(p)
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
