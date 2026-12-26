import { Chess, type Square } from 'chess.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Board, type BoardTrace } from './Board.tsx'
import { frenchSan, type Move } from './chess.ts'
import { TenseLine } from './Lines.tsx'
import { Screen } from './Screen.tsx'
import type { Tense } from './trace.ts'

const OPTIONS: Record<string, { tense: Tense; title: string; text: string; right?: boolean }> = {
  live: {
    tense: 'present',
    title: 'Le français vous piège',
    text: 'En français, on dit « j’habite à Lyon depuis 2019 », au présent. En anglais, ce qui a commencé dans le passé et dure encore se dit avec have + participe passé.',
  },
  'have lived': {
    tense: 'perfect',
    title: 'C’est juste',
    text: '« Have lived » relie 2019 à aujourd’hui : vous y habitez toujours. Cette forme s’appelle le present perfect.',
    right: true,
  },
  lived: {
    tense: 'past',
    title: 'Cette phrase dit que c’est fini',
    text: '« I lived in Lyon » veut dire que vous n’y habitez plus. Or « since 2019 » montre que cela dure encore.',
  },
}

export function EnglishExercise() {
  const [answer, setAnswer] = useState<string | null>(null)
  const result = answer === null ? null : OPTIONS[answer]!
  const verdict = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (answer !== null) verdict.current?.focus({ preventScroll: true })
  }, [answer])

  return (
    <Screen title="Present perfect">
      <div className="course-english exercise">
        <p>On vous demande où vous habitez. Vous répondez :</p>
        <TenseLine
          before="I"
          answer={answer}
          after="in Lyon since 2019."
          wrong={result ? !result.right : false}
          tense={result?.tense ?? null}
          start="2019"
        >
          <p className="muted">J’habite à Lyon depuis 2019.</p>
        </TenseLine>
        {result ? (
          <>
            <h2 ref={verdict} tabIndex={-1}>
              {result.right ? '✓' : '✕'} {result.title}
            </h2>
            <p>{result.text}</p>
            {result.right ? (
              <a className="primary" href="#">
                Terminer
              </a>
            ) : (
              <button className="primary" onClick={() => setAnswer(null)}>
                Réessayer
              </button>
            )}
          </>
        ) : (
          <div className="choices" lang="en">
            {Object.keys(OPTIONS).map((option) => (
              <button key={option} className="secondary" onClick={() => setAnswer(option)}>
                {option}
              </button>
            ))}
          </div>
        )}
      </div>
    </Screen>
  )
}

const FEN = '3r2k1/ppq2ppp/8/3n4/2p5/2P1QN2/PP3PPP/4R1K1 w - - 0 1'
const LINE: [Move, Move, Move] = [
  { from: 'e3', to: 'e8' },
  { from: 'd8', to: 'e8' },
  { from: 'e1', to: 'e8' },
]
const REPLY_MS = 1100
const VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 }
const same = (a: Move, b: Move) => a.from === b.from && a.to === b.to

/** Position after the moves. */
function replay(moves: Move[]) {
  const game = new Chess(FEN)
  for (const m of moves) game.move({ ...m, promotion: 'q' })
  return game
}

/** Black's best capture of the queen, with the least valuable piece. */
const queenCapture = (game: Chess) =>
  game
    .moves({ verbose: true })
    .filter((m) => m.captured === 'q')
    .sort((a, b) => VALUES[a.piece] - VALUES[b.piece])[0]

export function ChessExercise() {
  const [moves, setMoves] = useState<Move[]>([])
  const game = useMemo(() => replay(moves), [moves])
  const cells = useMemo(() => game.board().flat(), [game])

  const last = moves.at(-1)
  const wrong = last !== undefined && !same(last, LINE[moves.length - 1]!)
  const done = game.isCheckmate()
  const waiting = moves.length === 1 && !wrong

  useEffect(() => {
    if (!waiting) return
    const timer = setTimeout(() => setMoves((m) => [...m, LINE[1]]), REPLY_MS)
    return () => clearTimeout(timer)
  }, [waiting])

  const reply = wrong && moves.length === 1 ? queenCapture(game) : undefined
  const guard: BoardTrace = { from: 'd8', to: 'g8', hollow: true }
  const traces: BoardTrace[] = !last
    ? []
    : wrong
      ? [
          { ...last, animated: true },
          ...(moves.length === 1 ? [reply ? { from: reply.from, to: reply.to, hollow: true } : guard] : []),
        ]
      : moves.slice(-2).map((m, i, shown) => {
          const n = moves.length - shown.length + i
          return { ...m, hollow: n % 2 === 1, animated: i === shown.length - 1 }
        })

  const [title, text] = done
    ? ['✓ Échec et mat', 'Vous avez donné la dame pour attirer la tour, seule gardienne de la 8e rangée. C’est le mat du couloir : le roi est bloqué par ses propres pions.']
    : wrong
      ? [
          '✕ Ce coup ne mate pas',
          moves.length > 1
            ? 'La tour noire est arrivée en e8. Depuis e1, votre tour pouvait la prendre.'
            : reply
              ? `Les Noirs peuvent prendre votre dame en ${reply.to}. Et la tour d8 garde toujours la 8e rangée.`
              : 'La tour d8 garde toujours la 8e rangée. Cherchez un coup qui l’oblige à partir.',
        ]
      : moves.length === 1
        ? ['Échec au roi', 'Les Noirs n’ont qu’un seul coup : prendre la dame avec la tour.']
        : moves.length === 2
          ? ['La tour a quitté d8', 'Les Noirs ont pris votre dame en e8. Plus rien ne garde la 8e rangée derrière leur tour. Terminez.']
          : [null, 'Touchez une pièce, puis sa case d’arrivée.']

  return (
    <Screen title="Mat du couloir">
      <p>Les Blancs jouent et matent en deux coups.</p>
      <Board
        cells={cells}
        turn={done || wrong || waiting ? null : 'w'}
        targetsFrom={(from: Square) => game.moves({ square: from, verbose: true }).map((m) => m.to)}
        lastMove={last}
        checked={game.inCheck() ? (game.findPiece({ type: 'k', color: game.turn() })[0] ?? null) : null}
        traces={traces}
        onMove={(move) => setMoves([...moves, move])}
      />
      <div className="feedback" role="status">
        {title && <h2>{title}</h2>}
        <p>{text}</p>
      </div>
      <p className="notation">
        {game
          .history()
          .map((san, i) => `${i % 2 ? '' : `${i / 2 + 1}. `}${frenchSan(san)}`)
          .join(' ')}
      </p>
      {wrong && (
        <button className="primary" onClick={() => setMoves(moves.slice(0, -1))}>
          Reprendre le coup
        </button>
      )}
      {done && (
        <div className="row">
          <button className="secondary" onClick={() => setMoves([])}>
            Rejouer
          </button>
          <a className="primary" href="#">
            Terminer
          </a>
        </div>
      )}
    </Screen>
  )
}
