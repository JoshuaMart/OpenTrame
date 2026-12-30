import type { Issue, Lesson, ParsedFile, StepOf } from '@opentrame/schema'
import { Chess } from 'chess.js'
import { frenchLine, frenchSan, playUci, toUci } from './notation.ts'
import { reachOf, squaresOf } from './squares.ts'

type Report = ParsedFile<Lesson>['issue']
type Line = StepOf<'chess-line'>

export interface Candidate {
  move: string
  /** Centipawns for the side to move. A forced mate is worth about 100 000. */
  score: number
  /** Expected continuation, `move` included. */
  line: string[]
}
/** Best moves of a position, best first. Injected: this package does not depend on an engine. */
export type Analyse = (fen: string, count: number) => Promise<Candidate[]>

/** The solution must beat the second best move by this much, or the exercise would refuse a good move. */
export const MIN_GAP = 150
/** The exhaustive search is instant up to there. */
export const MAX_MATE = 2

const VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }

export function material(game: Chess, colour: 'w' | 'b'): number {
  return game
    .board()
    .flat()
    .reduce((sum, p) => sum + (p ? VALUES[p.type] * (p.color === colour ? 1 : -1) : 0), 0)
}

/** Every move that mates in at most `n` moves, whatever the opponent plays. */
export function matingMoves(game: Chess, n: number): string[] {
  return game.moves({ verbose: true }).flatMap((move) => {
    game.move(move)
    const wins =
      game.isCheckmate() ||
      (n > 1 &&
        !game.isGameOver() &&
        game.moves({ verbose: true }).every((reply) => {
          game.move(reply)
          const found = matingMoves(game, n - 1).length > 0
          game.undo()
          return found
        }))
    game.undo()
    return wins ? [toUci(move)] : []
  })
}

function open(fen: string): Chess | string {
  try {
    const game = new Chess(fen)
    /* chess.js accepts a position where the side that just moved is in check. */
    const other = fen.split(' ')
    other[1] = game.turn() === 'w' ? 'b' : 'w'
    other[3] = '-'
    if (new Chess(other.join(' '), { skipValidation: true }).inCheck()) return 'le camp qui vient de jouer est en échec'
    return game
  } catch (e) {
    return e instanceof Error ? e.message : String(e)
  }
}

/** Every legal move that applies a rule. `safe` has no rule: the engine decides. */
export function movesFor(game: Chess, goal: Exclude<Line['goal'], 'mate' | 'material' | 'safe' | 'plan'>): string[] {
  return game
    .moves({ verbose: true })
    .filter((m) => {
      if (goal === 'capture') return m.isCapture() || m.isEnPassant()
      if (goal === 'castle') return m.isKingsideCastle() || m.isQueensideCastle()
      if (goal === 'promote') return m.promotion === 'q'
      if (goal === 'en-passant') return m.isEnPassant()
      return /[+#]$/.test(m.san)
    })
    .map(toUci)
}

/** A safe move is close to the best one. Between the two limits, nobody could say if it is right. */
const SAFE = 80

/** Beyond five points, more or less changes nothing: the game is won, or lost. */
const capped = (all: Candidate[]) => all.map((c) => ({ ...c, score: Math.max(-500, Math.min(500, c.score)) }))

/** The move of a plan must be sound. That the prompt leaves no other choice is for the reviewer: no engine reads a sentence. */
async function checkPlan(move: Line['moves'][number], fen: string, legal: ReadonlySet<string>, path: (string | number)[], report: Report, analyse: Analyse): Promise<Issue[]> {
  const best = capped(await analyse(fen, 1))[0]!
  const issues: Issue[] = []
  for (const uci of [move.play, ...move.also]) {
    if (uci === best.move) continue
    const where = [...path, uci === move.play ? 'play' : 'also']
    if (!legal.has(uci)) {
      issues.push(report(where, `${uci} est un coup impossible ici`))
      continue
    }
    /* Looking at the position after the move is much faster than ranking every legal move. No candidate: mate, or stalemate. */
    const after = new Chess(fen)
    playUci(after, uci)
    const reply = capped(await analyse(after.fen(), 1))[0]
    const loss = best.score - (reply ? -reply.score : after.isCheckmate() ? 500 : 0)
    if (loss > SAFE) issues.push(report(where, `${frenchLine(fen, [uci])} perd ${(loss / 100).toLocaleString('fr')} pion par rapport à ${frenchLine(fen, [best.move])} : un plan se joue avec un bon coup`))
  }
  return issues
}

async function checkRule(step: Line, game: Chess, path: (string | number)[], report: Report, analyse: Analyse): Promise<Issue[]> {
  const move = step.moves[0]!
  const given = [move.play, ...move.also]
  const name = (uci: string) => frenchLine(step.fen, [uci])
  const legal = game.moves({ verbose: true }).map(toUci)
  const unknown = given.filter((m) => !legal.includes(m))
  if (unknown.length) return [report([...path, 'also'], `coup impossible ici : ${unknown.join(', ')}`)]
  let right: string[]
  if (step.goal === 'safe') {
    const all = capped(await analyse(step.fen, legal.length))
    const best = all[0]!.score
    const doubtful = all.filter((c) => best - c.score > SAFE && best - c.score < MIN_GAP).map((c) => c.move)
    if (doubtful.length) return [report([...path, 'play'], `ni sûr ni vraiment mauvais : ${doubtful.map(name).join(', ')}. Changer la position`)]
    right = all.filter((c) => best - c.score <= SAFE).map((c) => c.move)
  } else right = movesFor(game, step.goal as 'check')
  const missing = right.filter((m) => !given.includes(m))
  const extra = given.filter((m) => !right.includes(m))
  const issues: Issue[] = []
  if (missing.length) issues.push(report([...path, 'also'], `ces coups sont justes aussi : ${missing.map((m) => `${name(m)} (${m})`).join(', ')}`))
  if (extra.length) issues.push(report([...path, 'also'], `ces coups ne sont pas justes : ${extra.map(name).join(', ')}`))
  return issues
}

async function checkLine(step: Line, base: (string | number)[], report: Report, analyse: Analyse): Promise<Issue[]> {
  const issues: Issue[] = []
  const game = open(step.fen)
  if (typeof game === 'string') return [report([...base, 'fen'], `position impossible (${game})`)]
  const player = game.turn()
  const before = material(game, player)
  if (step.goal === 'mate' && step.moves.length > MAX_MATE)
    return [report([...base, 'moves'], `un mat en plus de ${MAX_MATE} coups ne peut pas encore être vérifié`)]

  for (const [i, move] of step.moves.entries()) {
    const path = [...base, 'moves', i]
    const fen = game.fen()
    const legal = new Set(game.moves({ verbose: true }).map(toUci))

    const seen = new Set<string>()
    move.mistakes.forEach((mistake, j) =>
      mistake.moves.forEach((uci, k) => {
        const where = [...path, 'mistakes', j, 'moves', k]
        if (!legal.has(uci)) issues.push(report(where, `${uci} est un coup impossible ici`))
        if (uci === move.play) issues.push(report(where, `${uci} est la solution`))
        if (seen.has(uci)) issues.push(report(where, `${uci} a déjà une explication`))
        seen.add(uci)
      }),
    )

    for (const uci of move.also) if (seen.has(uci)) issues.push(report([...path, 'mistakes'], `${uci} est aussi dans also`))
    if (step.goal !== 'mate' && step.goal !== 'material' && step.goal !== 'plan') return [...issues, ...(await checkRule(step, game, path, report, analyse))]
    if (!legal.has(move.play)) return [...issues, report([...path, 'play'], `${move.play} est un coup impossible ici`)]
    const name = (uci: string) => frenchLine(fen, [uci])
    if (step.goal === 'mate') {
      const left = step.moves.length - i
      const winning = matingMoves(game, left)
      if (!winning.includes(move.play)) issues.push(report([...path, 'play'], `${name(move.play)} ne force pas le mat en ${left}`))
      const others = winning.filter((m) => m !== move.play)
      if (others.length) issues.push(report([...path, 'play'], `d’autres coups matent aussi : ${others.map(name).join(', ')}`))
    } else if (step.goal === 'plan') issues.push(...(await checkPlan(move, fen, legal, path, report, analyse)))
    else {
      const [best, second] = await analyse(fen, 2)
      if (best && best.move !== move.play)
        issues.push(report([...path, 'play'], `le moteur préfère ${name(best.move)} à ${name(move.play)}`))
      else if (best && second && best.score - second.score < MIN_GAP)
        issues.push(report([...path, 'play'], `${name(second.move)} est presque aussi bon : la solution doit être nettement meilleure`))
    }

    playUci(game, move.play)
    if (move.reply && !playUci(game, move.reply))
      return [...issues, report([...path, 'reply'], `${move.reply} est un coup impossible ici`)]
  }

  if (step.goal === 'material' && material(game, player) <= before)
    issues.push(report([...base, 'goal'], 'la solution ne gagne pas de matériel'))
  return issues
}

/** Chess rules of a lesson: positions, moves, and a single solution. */
export async function checkChess(lesson: Lesson, report: Report, analyse: Analyse): Promise<Issue[]> {
  const issues: Issue[] = []
  for (const [i, step] of lesson.steps.entries()) {
    const base = ['steps', i]
    if (step.type === 'chess-line') issues.push(...(await checkLine(step, base, report, analyse)))
    if (step.type === 'chess-squares') {
      const game = open(step.fen)
      if (typeof game === 'string') issues.push(report([...base, 'fen'], `position impossible (${game})`))
      else if (step.square && !game.get(step.square as Parameters<Chess['get']>[0])) issues.push(report([...base, 'square'], `il n’y a pas de pièce en ${step.square}`))
      else if (!squaresOf(step).length) issues.push(report([...base, 'ask'], 'il n’y a aucune case à toucher'))
    }
    if (step.type === 'chess-explanation') {
      const game = open(step.fen)
      if (typeof game === 'string') issues.push(report([...base, 'fen'], `position impossible (${game})`))
      else {
        step.arrows?.forEach((uci, j) => {
          if (!game.get(uci.slice(0, 2) as Parameters<Chess['get']>[0]))
            issues.push(report([...base, 'arrows', j], `il n’y a pas de pièce en ${uci.slice(0, 2)}`))
        })
        if (step.moves && !reachOf(step.fen, step.moves).length) issues.push(report([...base, 'moves'], `aucun coup possible depuis ${step.moves} : la pièce doit être au camp qui a le trait`))
      }
    }
  }
  return issues
}

/**
 * What really happens after each wrong move, to compare with the written explanations.
 * A program cannot tell whether a sentence is true: the reviewer needs these facts.
 */
export async function chessFacts(step: Line, analyse: Analyse): Promise<string[]> {
  const game = new Chess(step.fen)
  const player = game.turn()
  const out: string[] = []
  for (const [i, move] of step.moves.entries()) {
    const fen = game.fen()
    const written = new Map(move.mistakes.flatMap((m) => m.moves.map((uci) => [uci, m.feedback] as const)))
    out.push(`Coup ${i + 1}, solution ${frenchLine(fen, [move.play])}`)
    for (const m of game.moves({ verbose: true })) {
      const uci = toUci(m)
      if (uci === move.play || move.also.includes(uci)) continue
      const start = material(game, player)
      game.move(m)
      let fact = game.isCheckmate() ? 'mat' : game.isDraw() ? 'partie nulle' : ''
      if (!fact) {
        const [best] = await analyse(game.fen(), 1)
        const after = new Chess(game.fen())
        const line = best?.line.slice(0, 4) ?? []
        for (const next of line) playUci(after, next)
        const change = material(after, player) - start
        fact = `${frenchLine(game.fen(), line)} (${change > 0 ? '+' : ''}${change} pour l’élève, évaluation ${((-(best?.score ?? 0)) / 100).toFixed(1)})`
      }
      game.undo()
      out.push(`  ${written.has(uci) ? '●' : '○'} ${frenchSan(m.san)} → ${fact}`)
      const text = written.get(uci)
      if (text) out.push(`      « ${text} »`)
    }
    out.push(`  ○ autres : « ${move.fallback} »`)
    playUci(game, move.play)
    if (move.reply) playUci(game, move.reply)
  }
  return out
}
