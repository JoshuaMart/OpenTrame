import { judge, position, toBoardMove, type BoardMove, type Outcome } from '@opentrame/chess'
import type { Step, StepOf } from '@opentrame/schema'
import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { Board, type BoardTrace } from './Board.tsx'
import { GapSentence } from './Lines.tsx'

export interface Answer {
  answer: string
  correct: boolean
  assisted: boolean
  retry: boolean
}

export interface StepProps<T extends Step = Step> {
  step: T
  /** Language being learnt. */
  lang: string | undefined
  nextLabel: string
  /** Assessment: one try, no help, and no correction before the end. */
  exam?: boolean
  /** Called at each try. The first one is the one that counts. */
  onAnswer: (answer: Answer) => void
  onNext: () => void
}

/** Moves the screen reader and the scroll to the result. */
function Verdict({ mark, title, children }: { mark?: '✓' | '✕'; title: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
    ref.current?.parentElement?.scrollIntoView({ block: 'nearest' })
  }, [])
  return (
    <div className="verdict-box">
      <h2 ref={ref} tabIndex={-1}>
        {mark && `${mark} `}
        {title}
      </h2>
      <p>{children}</p>
    </div>
  )
}

const Next = ({ label, onNext }: { label: string; onNext: () => void }) => (
  <button type="button" className="primary" onClick={onNext}>
    {label}
  </button>
)

function Explanation({ step, lang, nextLabel, onNext }: StepProps<StepOf<'explanation'>>) {
  return (
    <>
      <p className="lead">{step.text}</p>
      {step.examples && (
        <ul className="examples">
          {step.examples.map((e) => (
            <li key={e.text}>
              <b lang={lang}>{e.text}</b>
              <span>{e.translation}</span>
            </li>
          ))}
        </ul>
      )}
      <Next label={nextLabel} onNext={onNext} />
    </>
  )
}

function GapChoice({ step, lang, nextLabel, exam, onAnswer, onNext }: StepProps<StepOf<'gap-choice'>>) {
  const [chosen, setChosen] = useState<string | null>(null)
  const [tried, setTried] = useState<string[]>([])
  const option = step.options.find((o) => o.text === chosen)
  return (
    <>
      <p>{step.context ?? 'Complétez la phrase.'}</p>
      <GapSentence
        before={step.before}
        answer={chosen}
        after={step.after}
        wrong={option ? !option.correct : false}
        tense={option?.tense ?? null}
        start={step.timeline?.from ?? null}
        lang={lang}
      >
        <p className="muted">{step.translation}</p>
      </GapSentence>
      {option ? (
        <>
          <Verdict key={option.text} mark={option.correct ? '✓' : '✕'} title={option.correct ? 'C’est juste' : 'Pas tout à fait'}>
            {option.feedback}
          </Verdict>
          {option.correct ? (
            <Next label={nextLabel} onNext={onNext} />
          ) : (
            <button type="button" className="primary" onClick={() => setChosen(null)}>
              Réessayer
            </button>
          )}
        </>
      ) : (
        <div className="choices" lang={lang}>
          {step.options.map((o) => (
            <button
              key={o.text}
              type="button"
              className="secondary"
              disabled={tried.includes(o.text)}
              onClick={() => {
                onAnswer({ answer: o.text, correct: o.correct, assisted: false, retry: tried.length > 0 })
                if (exam) return onNext()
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

function Dialogue({ step, lang, nextLabel, exam, onAnswer, onNext }: StepProps<StepOf<'dialogue'>>) {
  const { lines } = step
  const nextReply = (from: number) => lines.findIndex((l, i) => i >= from && l.kind === 'reply')
  const [at, setAt] = useState(() => nextReply(0))
  const [chosen, setChosen] = useState<string | null>(null)
  const [tried, setTried] = useState<string[]>([])
  const [translated, setTranslated] = useState(false)
  /** One mistake anywhere is the answer that counts, as in a line of moves. */
  const failed = useRef(false)
  const prompt = useRef<HTMLParagraphElement>(null)
  const first = useRef(true)
  useEffect(() => {
    /* The button that was pressed is gone: move to what has just been said. */
    if (!first.current) {
      prompt.current?.focus({ preventScroll: true })
      prompt.current?.parentElement?.scrollIntoView({ block: 'nearest' })
    }
    first.current = false
  }, [at])

  const line = lines[at]
  if (line?.kind !== 'reply') return null
  const option = line.options.find((o) => o.text === chosen)
  const isLast = nextReply(at + 1) < 0
  const said = (l: (typeof lines)[number]) => (l.kind === 'reply' ? l.options.find((o) => o.correct)!.text : l.text)
  const shown = lines.slice(0, option?.correct ? (isLast ? lines.length : at + 1) : at)
  const advance = () => {
    setAt(nextReply(at + 1))
    setChosen(null)
    setTried([])
  }

  return (
    <>
      <p>{step.context}</p>
      <ol className="dialogue">
        {shown.map((l, i) => (
          <li key={i} className={l.kind === 'reply' ? 'mine' : undefined}>
            <small>{l.kind === 'reply' ? 'Vous' : l.speaker}</small>
            <b lang={lang}>{said(l)}</b>
            {translated && l.kind === 'said' && <span>{l.translation}</span>}
          </li>
        ))}
      </ol>
      {shown.length > 0 && (
        <button type="button" className="link" aria-pressed={translated} onClick={() => setTranslated(!translated)}>
          {translated ? 'Masquer les traductions' : 'Afficher les traductions'}
        </button>
      )}
      {option ? (
        <>
          <Verdict key={`${at}${option.text}`} mark={option.correct ? '✓' : '✕'} title={option.correct ? 'C’est juste' : 'Pas tout à fait'}>
            {!option.correct && <>{'«\u00a0'}<span lang={lang}>{option.text}</span>{'\u00a0»'}<br /></>}
            {option.feedback}
          </Verdict>
          {!option.correct ? (
            <button type="button" className="primary" onClick={() => setChosen(null)}>Réessayer</button>
          ) : isLast ? (
            <Next label={nextLabel} onNext={onNext} />
          ) : (
            <Next label="Suite du dialogue" onNext={advance} />
          )}
        </>
      ) : (
        <div>
          <p className="prompt" ref={prompt} tabIndex={-1}><b>À vous.</b> {line.prompt}</p>
          <div className="choices long" lang={lang}>
            {line.options.map((o) => (
              <button
                key={o.text}
                type="button"
                className="secondary"
                disabled={tried.includes(o.text)}
                onClick={() => {
                  if (!o.correct || isLast) {
                    onAnswer({ answer: o.text, correct: o.correct, assisted: false, retry: failed.current })
                    if (exam) return onNext()
                  }
                  if (exam) return advance()
                  if (!o.correct) failed.current = true
                  setTried([...tried, o.text])
                  setChosen(o.text)
                }}
              >
                {o.text}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

function ChessExplanation({ step, nextLabel, onNext }: StepProps<StepOf<'chess-explanation'>>) {
  const { cells, checked } = useMemo(() => position(step.fen), [step.fen])
  return (
    <>
      <Board
        cells={cells}
        turn={null}
        targetsFrom={() => []}
        onMove={() => {}}
        checked={checked}
        traces={(step.arrows ?? []).map((a) => ({ ...toBoardMove(a), animated: true }))}
      />
      <p className="lead">{step.text}</p>
      <Next label={nextLabel} onNext={onNext} />
    </>
  )
}

const REPLY_MS = 1100

function ChessLine({ step, nextLabel, exam, onAnswer, onNext }: StepProps<StepOf<'chess-line'>>) {
  const [played, setPlayed] = useState<string[]>([])
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [hints, setHints] = useState(0)
  const [solved, setSolved] = useState(false)
  /** The first wrong move is the answer that counts. What follows is a new try. */
  const failed = useRef(false)

  const side = useMemo(() => position(step.fen).turn, [step.fen])
  const { cells, turn, checked, notation, targetsFrom } = useMemo(() => position(step.fen, played), [step.fen, played])
  const wrong = outcome?.kind === 'wrong' ? outcome : null
  const waiting = outcome?.kind === 'right' && outcome.reply !== null && turn !== side
  const names = side === 'w' ? { player: 'vous', other: 'les Noirs' } : { player: 'vous', other: 'les Blancs' }

  useEffect(() => {
    if (!waiting || outcome?.kind !== 'right') return
    const timer = setTimeout(() => setPlayed((p) => [...p, outcome.reply!]), REPLY_MS)
    return () => clearTimeout(timer)
  }, [waiting, outcome])

  const onMove = (move: BoardMove) => {
    const result = judge(step, played.length / 2, played, move)
    if (exam && (result.kind === 'wrong' || result.finished)) {
      onAnswer({ answer: [...played, result.move].join(' '), correct: result.kind === 'right', assisted: false, retry: false })
      return onNext()
    }
    setOutcome(result)
    setPlayed([...played, result.move])
    if (result.kind === 'wrong') {
      onAnswer({ answer: result.move, correct: false, assisted: hints > 0, retry: failed.current })
      failed.current = true
    } else if (result.finished) {
      setSolved(true)
      onAnswer({ answer: [...played, result.move].join(' '), correct: true, assisted: hints > 0, retry: failed.current })
    }
  }

  const showSolution = () => {
    const line = step.moves.flatMap((m) => [m.play, ...(m.reply ? [m.reply] : [])])
    onAnswer({ answer: 'solution', correct: false, assisted: true, retry: failed.current })
    failed.current = true
    setPlayed(line)
    setOutcome(null)
    setSolved(true)
  }

  const last = played.at(-1)
  const traces: BoardTrace[] = wrong
    ? [{ ...toBoardMove(wrong.move), animated: true }, ...(wrong.punishment ? [{ ...wrong.punishment, hollow: true }] : [])]
    : played.slice(-2).map((uci, i, shown) => ({
        ...toBoardMove(uci),
        hollow: (played.length - shown.length + i) % 2 === 1,
        animated: i === shown.length - 1,
      }))

  return (
    <>
      <p>{step.prompt}</p>
      <Board
        cells={cells}
        side={side}
        turn={wrong || solved || waiting ? null : side}
        targetsFrom={targetsFrom}
        onMove={onMove}
        lastMove={last ? toBoardMove(last) : null}
        checked={checked}
        traces={traces}
      />
      {traces.length > 0 && (
        <p className="key" aria-hidden="true">
          <span><i />{names.player}</span>
          {traces.some((t) => t.hollow) && <span><i className="hollow" />{names.other}{wrong ? ', s’ils répondent' : ''}</span>}
        </p>
      )}
      {wrong ? (
        <Verdict key={`${played.length}${wrong.move}`} mark="✕" title="Ce n’est pas le bon coup">
          {wrong.feedback}
        </Verdict>
      ) : solved ? (
        <Verdict mark="✓" title={failed.current && !outcome ? 'La solution' : 'C’est trouvé'}>
          {step.success}
        </Verdict>
      ) : (
        <div role="status">
          {waiting ? (
            <p>{exam ? 'L’adversaire répond.' : 'Bon coup. L’adversaire répond.'}</p>
          ) : outcome?.kind === 'right' ? (
            <p>{(!exam && outcome.after) || 'À vous de jouer.'}</p>
          ) : hints === 0 ? (
            <p>Touchez une pièce, puis sa case d’arrivée.</p>
          ) : (
            step.hints.slice(0, hints).map((h, i) => (
              <p key={h}>
                <b>Indice {i + 1}.</b> {h}
              </p>
            ))
          )}
        </div>
      )}
      {notation && <p className="notation">{notation}</p>}
      {wrong ? (
        <button
          type="button"
          className="primary"
          onClick={() => {
            const before = played.slice(0, -1)
            setPlayed(before)
            /* Back to the explanation of the previous reply, if there was one. */
            const previous = step.moves[before.length / 2 - 1]
            setOutcome(previous ? { kind: 'right', move: previous.play, reply: previous.reply ?? null, after: previous.after ?? null, finished: false } : null)
          }}
        >
          Reprendre le coup
        </button>
      ) : solved ? (
        <Next label={nextLabel} onNext={onNext} />
      ) : exam ? null : (
        <div className="row">
          {played.length === 0 && hints < step.hints.length && (
            <button type="button" className="secondary" onClick={() => setHints(hints + 1)}>
              {hints ? 'Autre indice' : 'Indice'}
            </button>
          )}
          {!waiting && (
            <button type="button" className="secondary" onClick={showSolution}>
              Solution
            </button>
          )}
        </div>
      )}
    </>
  )
}

/** A new type of exercise is added here, in the schema, and nowhere else. */
const VIEWS: { [T in Step['type']]: ComponentType<StepProps<StepOf<T>>> } = {
  explanation: Explanation,
  'gap-choice': GapChoice,
  dialogue: Dialogue,
  'chess-explanation': ChessExplanation,
  'chess-line': ChessLine,
}

export function StepView(props: StepProps) {
  const View = VIEWS[props.step.type] as ComponentType<StepProps>
  return <View {...props} />
}
