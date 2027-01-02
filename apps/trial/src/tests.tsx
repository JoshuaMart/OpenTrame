import { useCallback, useEffect, useState } from 'react'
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
