import type { StepOf } from '@libreanglais/schema'
import { useEffect, useRef, useState } from 'react'
import { Next, Verdict, type StepProps } from './steps.tsx'
import { PLAIN, Portrait } from './story.tsx'

/** A message, an e-mail or a notice, then questions on it. The text stays, and the line that answers is marked. */
export function Reading({ step, lang, nextLabel, exam, staging = PLAIN, onAnswer, onNext, onPart }: StepProps<StepOf<'reading'>>) {
  const { form, from, title, lines, questions } = step
  const [at, setAt] = useState(0)
  const [chosen, setChosen] = useState<string | null>(null)
  const [tried, setTried] = useState<string[]>([])
  /** One mistake anywhere is the answer that counts, as in a dialogue. */
  const failed = useRef(false)
  const prompt = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    /* The button that was pressed is gone: move to the next question. The first one is under a text to read first. */
    if (at > 0) prompt.current?.focus()
    onPart?.(at)
  }, [at])

  const question = questions[at]!
  const option = question.options.find((o) => o.text === chosen)
  const isLast = at === questions.length - 1
  const done = isLast && option?.correct
  return (
    <>
      <p className="context">{step.context}</p>
      <article className={`paper on-${form}`}>
        {from && (
          <header>
            {form === 'message' && <Portrait look={staging.lookOf(from)} />}
            <small>{form === 'email' && 'De : '}{from}</small>
          </header>
        )}
        {title && <h2 lang={lang}>{title.text}{done && <span lang="fr">{title.translation}</span>}</h2>}
        {lines.map((l, i) => (
          <p key={l.text} lang={lang} className={option && question.line === i + 1 ? 'found' : undefined}>
            {l.text}
            {done && <span lang="fr">{l.translation}</span>}
          </p>
        ))}
      </article>
      <p className="prompt" ref={prompt} tabIndex={-1}>
        {questions.length > 1 && <small>Question {at + 1} sur {questions.length}</small>}
        <b>{question.question}</b>
      </p>
      {option ? (
        <Verdict
          key={`${at}${option.text}`}
          mark={option.correct ? '✓' : '✕'}
          title={option.correct ? 'C’est ça' : 'Pas tout à fait'}
          action={
            !option.correct ? <Next label="Relire et réessayer" onNext={() => setChosen(null)} />
            : isLast ? <Next label={nextLabel} onNext={onNext} />
            : <Next label="Question suivante" onNext={() => { setAt(at + 1); setChosen(null); setTried([]) }} />
          }
        >
          {option.feedback}
          {done && <span className="aside">La traduction est sous le texte, ligne par ligne.</span>}
        </Verdict>
      ) : (
        <div className="choices">
          {question.options.map((o) => (
            <button
              key={o.text}
              type="button"
              className="secondary"
              disabled={tried.includes(o.text)}
              onClick={() => {
                if (!o.correct || isLast) onAnswer({ answer: o.text, correct: o.correct, assisted: false, retry: failed.current })
                if (!o.correct) failed.current = true
                if (exam && (isLast || !o.correct)) return onNext()
                if (exam) return setAt(at + 1)
                setTried([...tried, o.text])
                setChosen(o.text)
              }}
            >
              {o.text}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
