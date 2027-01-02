import { useEffect, useRef, useState } from 'react'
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
