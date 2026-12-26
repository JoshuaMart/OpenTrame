import type { Problem, StepOf } from '@opentrame/schema'
import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js'
import { playUci } from './notation.ts'
import { punishment } from './punishment.ts'

type Line = StepOf<'chess-line'>

const VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }
const THE: Record<PieceSymbol, string> = { k: 'le roi', q: 'la dame', r: 'la tour', b: 'le fou', n: 'le cavalier', p: 'le pion' }
const BARE: Record<PieceSymbol, string> = { k: 'roi', q: 'dame', r: 'tour', b: 'fou', n: 'cavalier', p: 'pion' }
const A: Record<PieceSymbol, string> = { k: 'un roi', q: 'une dame', r: 'une tour', b: 'un fou', n: 'un cavalier', p: 'un pion' }
const capital = (s: string) => s[0]!.toUpperCase() + s.slice(1)
const other = (c: Color): Color => (c === 'w' ? 'b' : 'w')
const camp = (c: Color) => (c === 'w' ? 'les Blancs' : 'les Noirs')
const feminine = (p: PieceSymbol) => p === 'q' || p === 'r'

/*
 * Sentences for positions that nobody has explained. Each one repeats something the rules can prove.
 * When nothing can be proved, there is no sentence: never a guess.
 */

/** Why this move, already played on `game`, was not the solution. */
export function wrongFact(step: Line, index: number, game: Chess): string {
  const them = game.turn()
  if (game.isStalemate()) return 'C’est pat : l’adversaire ne peut plus jouer, et la partie est nulle.'
  const reply = punishment(game)
  if (reply) {
    game.move(reply.to[1] === '1' || reply.to[1] === '8' ? { ...reply, promotion: 'q' } : reply)
    const mate = game.isCheckmate()
    game.undo()
    if (mate) return `${capital(camp(them))} peuvent mater tout de suite.`
    const taken = game.get(reply.to)
    if (taken) return `${capital(camp(them))} peuvent prendre votre ${BARE[taken.type]} en ${reply.to}.`
  }
  if (step.goal === 'mate') {
    if (step.moves.length - index > 1) return 'Ce coup ne force pas le mat. Cherchez celui qui laisse le moins de choix à l’adversaire.'
    if (!game.inCheck()) return 'Le roi n’est pas en échec : ce n’est donc pas un mat.'
    const out = game.moves({ verbose: true })
    const flight = out.find((m) => m.piece === 'k' && !m.captured)
    if (flight) return `Il y a échec, mais le roi peut aller en ${flight.to}.`
    const capture = out.find((m) => m.captured)
    if (capture) return `Il y a échec, mais ${THE[capture.piece]} peut prendre votre ${BARE[capture.captured!]} en ${capture.to}.`
    return `Il y a échec, mais une pièce peut se mettre devant le roi, en ${out[0]!.to}.`
  }
  return 'Un autre coup gagnait du matériel.'
}

/** Enemy pieces that `from` attacks and that are worth taking: the king, a bigger piece, or one that nothing protects. */
function targets(game: Chess, from: Square, us: Color) {
  const mover = game.get(from)!
  return game
    .board()
    .flat()
    .filter((p) => p && p.color !== us && game.attackers(p.square, us).includes(from))
    .filter((p) => p!.type === 'k' || (p!.type !== 'p' && (VALUES[p!.type] > VALUES[mover.type] || !game.attackers(p!.square, other(us)).length)))
    .map((p) => p!)
}

/** The piece that `from` pins, and what stands behind it. */
function pinBy(game: Chess, from: Square, us: Color): { pinned: PieceSymbol; at: Square; behind: PieceSymbol } | null {
  const mover = game.get(from)!
  if (!'brq'.includes(mover.type)) return null
  const [file, rank] = [from.charCodeAt(0) - 97, Number(from[1])]
  for (const dx of [-1, 0, 1])
    for (const dy of [-1, 0, 1]) {
      if ((!dx && !dy) || (mover.type === 'b' && (!dx || !dy)) || (mover.type === 'r' && dx && dy)) continue
      const met: { type: PieceSymbol; color: Color; square: Square }[] = []
      for (let i = 1; i < 8 && met.length < 2; i++) {
        const [f, r] = [file + dx * i, rank + dy * i]
        if (f < 0 || f > 7 || r < 1 || r > 8) break
        const square = `${String.fromCharCode(97 + f)}${r}` as Square
        const piece = game.get(square)
        if (piece) met.push({ ...piece, square })
      }
      const [first, second] = met
      if (first && second && first.color !== us && second.color !== us && first.type !== 'k' && first.type !== 'p' && (second.type === 'k' || (second.type === 'q' && VALUES[first.type] < 9)))
        return { pinned: first.type, at: first.square, behind: second.type }
    }
  return null
}

const listed = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} et ${names.at(-1)}`)

/** What the whole line wins: « Vous prenez une tour contre un fou. » The last piece may still be taken back. Null if the gain is not certain. */
function balance(played: Move[], us: Color): string | null {
  const taken = (c: Color) => played.flatMap((m) => (m.color === c && m.captured ? [m.captured] : []))
  const [won, lost] = [taken(us), taken(other(us))]
  if (!won.length) return null
  const last = played.at(-1)!
  const worth = (all: PieceSymbol[]) => all.reduce((sum, p) => sum + VALUES[p], 0)
  if (new Chess(last.after).moves({ verbose: true }).some((m) => m.to === last.to)) {
    const risk = new Chess(last.after).get(last.to)!.type
    return worth(won) > worth(lost) + VALUES[risk] ? `Vous prenez ${listed(won.map((p) => A[p]))}${lost.length ? ` contre ${listed(lost.map((p) => A[p]))}` : ''}. Même si l’adversaire reprend, vous gagnez au change.` : null
  }
  if (worth(won) <= worth(lost)) return null
  return lost.length ? `Vous prenez ${listed(won.map((p) => A[p]))} contre ${listed(lost.map((p) => A[p]))}.` : `Vous prenez ${listed(won.map((p) => A[p]))} sans rien donner.`
}

/** Why the solution works, for the idea of this skill. Null when the rules do not prove it: such a problem must not be used. */
export function successFact({ fen, moves, goal, skill }: Problem): string | null {
  const start = new Chess(fen)
  const us = start.turn()
  const game = new Chess(fen)
  const played = moves.flatMap((uci) => playUci(game, uci) ?? [])
  if (played.length !== moves.length) return null
  const first = played[0]!
  const last = played.at(-1)!

  if (goal === 'mate') {
    if (!game.isCheckmate()) return null
    const king = game.findPiece({ type: 'k', color: other(us) })[0]!
    const out: string[] = []
    if (played.length > 1) {
      const after = new Chess(first.after)
      if (after.moves().length === 1) out.push(`Après votre premier coup, ${camp(other(us))} n’avaient qu’une seule réponse.`)
    }
    const near = Math.max(Math.abs(king.charCodeAt(0) - last.to.charCodeAt(0)), Math.abs(Number(king[1]) - Number(last.to[1]))) === 1
    const guard = game.attackers(last.to, us)[0]
    const home = us === 'w' ? '8' : '1'
    const front = us === 'w' ? '7' : '2'
    const shut = [-1, 0, 1].map((d) => String.fromCharCode(king.charCodeAt(0) + d)).filter((f) => f >= 'a' && f <= 'h').every((f) => game.get(`${f}${front}` as Square)?.color === other(us))
    const mover = game.get(last.to)!.type
    if (skill === 'back-rank-mate' && !(king[1] === home && last.to[1] === home && shut)) return null
    if (king[1] === home && last.to[1] === home && shut) out.push('Mat ! Le roi était enfermé derrière ses propres pièces.')
    else if (near && guard) out.push(`Mat ! ${capital(THE[game.get(guard)!.type])} en ${guard} protège votre ${BARE[mover]} : le roi ne peut pas ${feminine(mover) ? 'la' : 'le'} prendre.`)
    else out.push('Mat ! Le roi est en échec, et il n’a plus une seule case sûre.')
    return out.join(' ')
  }

  const sum = balance(played, us)
  if (!sum) return null
  const after = new Chess(first.after)
  const name = (p: { type: PieceSymbol; square: Square }) => (p.type === 'k' ? THE.k : `${THE[p.type]} en ${p.square}`)
  if (skill === 'hanging-pieces') {
    if (!first.captured || first.captured === 'p' || start.attackers(first.to, other(us)).length || after.moves({ verbose: true }).some((m) => m.to === first.to)) return null
    return `Personne ne protégeait ${THE[first.captured]} en ${first.to}. ${sum}`
  }
  if (skill === 'forks') {
    const both = targets(after, first.to, us)
    return both.length > 1 ? `Votre ${BARE[after.get(first.to)!.type]} attaquait en même temps ${listed(both.map(name))}. ${sum}` : null
  }
  if (skill === 'pins') {
    if (first.captured) return null
    const pin = pinBy(after, first.to, us)
    return pin ? `${capital(THE[pin.pinned])} en ${pin.at} était ${feminine(pin.pinned) ? 'clouée' : 'cloué'} devant ${THE[pin.behind]}. ${sum}` : null
  }
  if (skill === 'remove-defender') {
    if (!first.captured || played.length < 3 || !last.captured || last.to === first.to) return null
    const target = start.get(last.to)
    if (target?.color !== other(us) || !start.attackers(last.to, other(us)).includes(first.to)) return null
    return `${capital(THE[first.captured])} en ${first.to} protégeait ${THE[target.type]} en ${last.to}. ${sum}`
  }
  return null
}

const IDEAS: Record<string, string> = {
  'hanging-pieces': 'Une pièce adverse est attaquée, et personne ne la protège.',
  forks: 'Un seul coup peut attaquer deux pièces à la fois.',
  pins: 'Deux pièces adverses sont l’une derrière l’autre, sur la même ligne.',
  'remove-defender': 'Une pièce adverse en protège une autre. Et si elle disparaissait ?',
}

/** A problem as an exercise of a lesson. Its explanations are worked out when they are needed. */
export function problemStep(problem: Problem): Line {
  const { id, fen, moves, goal, skill } = problem
  const game = new Chess(fen)
  const first = playUci(game, moves[0]!)!
  const who = capital(camp(first.color))
  const n = (moves.length + 1) / 2
  return {
    id,
    type: 'chess-line',
    prompt: goal === 'mate' ? `${who} jouent et matent en ${n > 1 ? `${n} coups` : 'un coup'}.` : `${who} jouent et gagnent du matériel.`,
    fen,
    goal,
    hints: [goal === 'mate' ? 'Regardez d’abord tous les coups qui donnent échec.' : (IDEAS[skill] ?? 'Regardez d’abord les prises.'), `Tout commence avec votre ${BARE[first.piece]} en ${first.from}.`],
    /* An empty fallback: see `judge`. */
    moves: moves.flatMap((play, i) => (i % 2 ? [] : [{ play, also: [], mistakes: [], fallback: '', reply: moves[i + 1] }])),
    success: successFact(problem) ?? 'C’était le bon coup.',
  }
}
