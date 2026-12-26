import { checkChess, playUci, problemStep, successFact } from '@opentrame/chess'
import { problemsSchema, type Lesson, type Problem } from '@opentrame/schema'
import { Chess } from 'chess.js'
import { readFile, writeFile } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import { resolve } from 'node:path'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { startEngine } from './engine.ts'
import { readPuzzles, type Puzzle } from './lichess.ts'

/*
 * node problems.ts           writes content/problems/chess-fr.json from the Lichess database (CC0)
 * node problems.ts --check   checks that file again with the engine, without the network
 * Finding every mate is slow, and each position is independent: the work is shared between threads.
 */
const FILE = resolve(import.meta.dirname, '../../../content/problems/chess-fr.json')
/** By skill: themes of Lichess, wanted and refused. */
const SKILLS: [skill: string, wanted: string[], refused: string[]][] = [
  ['hanging-pieces', ['hangingPiece'], ['mate']],
  ['forks', ['fork'], ['mate']],
  ['pins', ['pin'], ['mate', 'fork']],
  ['remove-defender', ['capturingDefender'], ['mate']],
  ['back-rank-mate', ['backRankMate'], []],
  ['mate-in-two', ['mateIn2'], ['backRankMate']],
  ['basic-mates', ['mateIn1'], ['backRankMate']],
]
const BANDS = [400, 500, 600, 700, 800, 900, 1000, 1100]
const PER_BAND = 14
const EASY = 72
/** Nobody measured these: a single move, already on the board. */
const GUESS = 300

interface Task {
  name: string
  /** Keeps the first `count` right ones. Without it, reports what is wrong. */
  count?: number
  list: Problem[]
}
type Done = { kept: Problem[]; faults: string[] }

const sourceOf = (p: Problem) => p.id.replace('-end', '')

async function work({ count, list }: Task): Promise<Done> {
  const engine = startEngine()
  const done: Done = { kept: [], faults: [] }
  try {
    for (const p of list) {
      if (done.kept.length === count) break
      const lesson = { steps: [problemStep(p)] } as unknown as Lesson
      const wrong = successFact(p) ? (await checkChess(lesson, (_path, message) => ({ message }) as never, engine.analyse)).map((i) => i.message) : ['aucune explication sûre']
      if (wrong.length) done.faults.push(...wrong.map((message) => `${p.id} : ${message}`))
      else done.kept.push(p)
    }
  } finally {
    engine.stop()
  }
  return done
}

/** Runs the tasks on a few threads, and gives the results in the order of the tasks. */
async function share(tasks: Task[]): Promise<Done[]> {
  const results: Done[] = []
  let next = 0
  const lane = async () => {
    for (let i = next++; i < tasks.length; i = next++)
      results[i] = await new Promise<Done>((ok, fail) => {
        const worker = new Worker(new URL(import.meta.url), { workerData: tasks[i] })
        worker.once('message', ok)
        worker.once('error', fail)
      })
  }
  await Promise.all(Array.from({ length: Math.max(1, Math.min(6, availableParallelism() - 2)) }, lane))
  return results
}

/** The last move of a longer puzzle, when it takes a piece that nothing protects, or mates. */
function ending(p: Puzzle, skill: string): Problem {
  const game = new Chess(p.fen)
  for (const uci of p.moves.slice(0, -1)) playUci(game, uci)
  return { id: `${p.id}-end`, skill, fen: game.fen(), moves: p.moves.slice(-1), goal: skill === 'basic-mates' ? 'mate' : 'material', difficulty: GUESS, guessed: true }
}

async function build(): Promise<Problem[]> {
  const pool: Puzzle[] = []
  for await (const p of readPuzzles({ max: 1200, popularity: 80, plays: 300, deviation: 90 })) if (p.moves.length <= 3) pool.push(p)
  /* A puzzle belongs to the first skill that wants it, so no position is used twice. */
  const owner = (p: Puzzle) => SKILLS.find(([, wanted, refused]) => wanted.every((t) => p.themes.includes(t)) && !refused.some((t) => p.themes.includes(t)))?.[0]
  const tasks: Task[] = SKILLS.flatMap(([skill]) =>
    BANDS.map((from, i) => ({
      name: `${skill} ${from}`,
      count: PER_BAND,
      list: pool
        .filter((p) => owner(p) === skill && p.rating >= (i ? from : 0) && p.rating < (BANDS[i + 1] ?? 1200))
        .map((p) => ({ id: p.id, skill, fen: p.fen, moves: p.moves, goal: p.themes.includes('mate') ? 'mate' : 'material', difficulty: p.rating })),
    })),
  )
  /* Longer lists than needed: some of these puzzles may already be used whole. */
  const long = pool.filter((p) => p.moves.length === 3 && p.rating < 900)
  tasks.push({ name: 'prises faciles', count: EASY * 2, list: long.filter((p) => !p.themes.includes('mate')).map((p) => ending(p, 'hanging-pieces')) })
  tasks.push({ name: 'mats faciles', count: EASY * 6, list: long.filter((p) => p.themes.includes('mateIn2')).map((p) => ending(p, 'basic-mates')) })

  const taken = new Set<string>()
  const kept = (await share(tasks)).flatMap((done, i) => {
    const own = done.kept.filter((p) => !taken.has(sourceOf(p))).slice(0, i < tasks.length - 2 ? PER_BAND : EASY)
    for (const p of own) taken.add(sourceOf(p))
    console.log(`${tasks[i]!.name.padEnd(24)} ${own.length}`)
    return own
  })
  return kept.toSorted((a, b) => a.difficulty - b.difficulty || (a.id < b.id ? -1 : 1))
}

if (!isMainThread) parentPort!.postMessage(await work(workerData as Task))
else if (process.argv.includes('--check')) {
  const all = problemsSchema.parse(JSON.parse(await readFile(FILE, 'utf8')))
  const parts = Array.from({ length: 24 }, (_, i) => ({ name: String(i), list: all.filter((_, n) => n % 24 === i) }))
  const faults = (await share(parts)).flatMap((d) => d.faults)
  for (const fault of faults) console.log(fault)
  console.log(`${all.length} problèmes, ${faults.length} erreur${faults.length > 1 ? 's' : ''}`)
  process.exitCode = faults.length ? 1 : 0
} else {
  const all = await build()
  await writeFile(FILE, `[\n${all.map((p) => `  ${JSON.stringify(p)}`).join(',\n')}\n]\n`)
  console.log(`${all.length} problèmes dans content/problems/chess-fr.json`)
}
