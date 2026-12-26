import { Chess, type Square } from 'chess.js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Board } from './Board.tsx'
import type { Move } from './chess.ts'
import { ProgressLine, TenseLine } from './Lines.tsx'
import type { Summary } from './measure.ts'
import { Recorder } from './recorder.ts'
import { Screen } from './Screen.tsx'
import type { Tense } from './trace.ts'

interface TestProps {
  onDone: (summary: Summary) => void
}

/** The first one is not measured: it includes the opening of the screen and the fonts. */
const REPLAYS = 10
const REPLAY_MS = 1300
const TENSES: [Tense, string][] = [
  ['perfect', 'have lived'],
  ['past', 'lived'],
  ['present', 'live'],
]

/** Leaving the app stops the images: the measure would be meaningless. */
function useStopWhenHidden(onHidden: () => void) {
  useEffect(() => {
    const check = () => document.hidden && onHidden()
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [onHidden])
}

export function LineTest({ onDone }: TestProps) {
  const [round, setRound] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [interrupted, setInterrupted] = useState(false)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (reduced || interrupted) return
    const recorder = new Recorder()
    recorder.hold()
    let count = 0
    const timer = setInterval(() => {
      count++
      if (count === 1) recorder.start()
      if (count < REPLAYS) return setRound(count)
      clearInterval(timer)
      onDone(recorder.stop())
    }, REPLAY_MS)
    return () => {
      clearInterval(timer)
      recorder.stop()
    }
  }, [attempt, interrupted, onDone, reduced])

  useStopWhenHidden(useCallback(() => setInterrupted(true), []))

  const [tense, answer] = TENSES[round % TENSES.length]!
  return (
    <Screen title="Ligne animée">
      {reduced ? (
        <p>Votre téléphone demande de réduire les animations. Réactivez-les dans ses réglages, puis revenez ici.</p>
      ) : interrupted ? (
        <>
          <p>L’essai a été interrompu, car l’application n’était plus à l’écran.</p>
          <button
            className="primary"
            onClick={() => {
              setRound(0)
              setInterrupted(false)
              setAttempt(attempt + 1)
            }}
          >
            Recommencer
          </button>
        </>
      ) : (
        <>
          <p>Regardez les lignes se dessiner, sans toucher l’écran. L’essai dure treize secondes.</p>
          <div className="card course-english" key={round}>
            <ProgressLine />
          </div>
          <div className="course-english">
            <TenseLine key={round} before="I" answer={answer} after="in Lyon." tense={tense} start="2019" />
          </div>
        </>
      )}
    </Screen>
  )
}

const BOARD_SECONDS = 30

/** `countTaps`: with TalkBack, sliding is not possible, so taps are measured instead. */
export function BoardTest({ onDone, countTaps }: TestProps & { countTaps: boolean }) {
  const [tapped, setTapped] = useState(false)
  const [game] = useState(() => new Chess())
  const [version, setVersion] = useState(0)
  const [lastMove, setLastMove] = useState<Move | null>(null)
  const [left, setLeft] = useState<number | null>(null)
  const recorder = useRef<Recorder | null>(null)
  const [interrupted, setInterrupted] = useState(false)

  const begin = useCallback(() => {
    if (recorder.current) return recorder.current
    const r = new Recorder()
    r.start()
    recorder.current = r
    setLeft(BOARD_SECONDS)
    return r
  }, [])

  const running = left !== null
  useEffect(() => {
    if (!running) return
    const startedAt = performance.now()
    const timer = setInterval(() => {
      const rest = BOARD_SECONDS - Math.floor((performance.now() - startedAt) / 1000)
      if (rest > 0) return setLeft(rest)
      clearInterval(timer)
      const summary = recorder.current?.stop()
      recorder.current = null
      if (summary) onDone(summary)
    }, 1000)
    return () => clearInterval(timer)
  }, [running, onDone])

  useEffect(() => () => void recorder.current?.stop(), [])

  useStopWhenHidden(
    useCallback(() => {
      if (!recorder.current) return
      recorder.current.stop()
      recorder.current = null
      setLeft(null)
      setInterrupted(true)
    }, []),
  )

  const activity = useMemo(
    () => ({
      onDragStart: () => {
        setInterrupted(false)
        setTapped(false)
        begin().hold()
      },
      onDragEnd: () => recorder.current?.release(),
      onTap: () => {
        setInterrupted(false)
        /* A tap moves almost nothing: counting it would give a pass without any drag. */
        if (countTaps) begin().pulse()
        else setTapped(true)
      },
      onInputDelay: (ms: number) => recorder.current?.inputDelay(ms),
    }),
    [begin, countTaps],
  )

  /* `version` changes with each move: chess.js keeps its state inside `game`. */
  const cells = useMemo(() => game.board().flat(), [game, version])
  const restart = () => {
    game.reset()
    setLastMove(null)
    setVersion((v) => v + 1)
  }

  return (
    <Screen title="Échiquier">
      <p>
        {countTaps
          ? 'Déplacez des pièces pendant trente secondes : choisissez une pièce, puis sa case d’arrivée.'
          : 'Posez le doigt sur une pièce et faites-la glisser sans le lever, jusqu’à sa case. Continuez pendant trente secondes.'}{' '}
        Vous jouez les Blancs et les Noirs. Le temps démarre au premier geste.
      </p>
      <p className="status" role={running ? undefined : 'status'}>
        {interrupted ? 'Essai interrompu. Touchez une pièce pour recommencer.' : running ? `Encore ${left} s.` : 'Prêt.'}
        {game.isGameOver() ? ' Partie terminée, remettez les pièces.' : ` Aux ${game.turn() === 'w' ? 'Blancs' : 'Noirs'} de jouer.`}
      </p>
      {tapped && <p role="status">Ce toucher n’est pas mesuré. Gardez le doigt posé et faites glisser la pièce.</p>}
      <Board
        cells={cells}
        turn={game.turn()}
        targetsFrom={(from: Square) => [...new Set(game.moves({ square: from, verbose: true }).map((m) => m.to))]}
        lastMove={lastMove}
        checked={game.inCheck() ? (game.findPiece({ type: 'k', color: game.turn() })[0] ?? null) : null}
        activity={activity}
        onMove={(move) => {
          game.move({ ...move, promotion: 'q' })
          setLastMove(move)
          setVersion((v) => v + 1)
        }}
      />
      <button className="secondary" onClick={restart}>
        Remettre les pièces
      </button>
    </Screen>
  )
}
