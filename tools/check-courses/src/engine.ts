import type { Analyse, Candidate } from '@opentrame/chess'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { createInterface } from 'node:readline'

const DEPTH = 14
const MATE = 100_000

/**
 * Stockfish is GPL-3.0: it runs as a separate program, for checks only.
 * Never import it from `apps` or `packages`.
 */
export function startEngine(): { analyse: Analyse; stop: () => void } {
  let child: ReturnType<typeof launch> | null = null
  let queue: Promise<unknown> = Promise.resolve()

  function launch() {
    const root = dirname(createRequire(import.meta.url).resolve('stockfish/package.json'))
    const process_ = spawn(process.execPath, [join(root, 'bin/stockfish-19-lite-single.js')], { stdio: ['pipe', 'pipe', 'inherit'] })
    process_.stdin.write('uci\n')
    return { process: process_, lines: createInterface({ input: process_.stdout }) }
  }

  const run = (fen: string, count: number) =>
    new Promise<Candidate[]>((resolve, reject) => {
      child ??= launch()
      const { process: engine, lines } = child
      const found: Candidate[] = []
      const onExit = () => reject(new Error('Stockfish s’est arrêté'))
      const onLine = (line: string) => {
        const info = /multipv (\d+) score (cp|mate) (-?\d+).* pv (.+)$/.exec(line)
        if (info) {
          const value = Number(info[3])
          const moves = info[4]!.trim().split(' ')
          const score = info[2] === 'cp' ? value : value > 0 ? MATE - value : -MATE - value
          found[Number(info[1]) - 1] = { move: moves[0]!, score, line: moves }
        }
        if (line.startsWith('bestmove')) {
          lines.off('line', onLine)
          engine.off('exit', onExit)
          resolve(found.filter(Boolean))
        }
      }
      engine.once('exit', onExit)
      lines.on('line', onLine)
      /* A cleared memory gives the same answer on every run. */
      engine.stdin.write(`setoption name MultiPV value ${count}\nucinewgame\nposition fen ${fen}\ngo depth ${DEPTH}\n`)
    })

  return {
    analyse: (fen, count) => {
      const next = queue.then(() => run(fen, count))
      queue = next.catch(() => {})
      return next
    },
    stop: () => void child?.process.kill(),
  }
}
