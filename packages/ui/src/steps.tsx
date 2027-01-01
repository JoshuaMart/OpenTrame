import { judge, position, reachOf, squaresOf, toBoardMove, type BoardMove, type Outcome } from '@opentrame/chess'
import type { Step, StepOf } from '@opentrame/schema'
import { useContext, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { Board, MoveMark, type BoardTrace } from './Board.tsx'
import { Icon } from './Icon.tsx'
import { fullSentence, GapSentence } from './Lines.tsx'
import { Listen, SpeechContext, usePlay } from './Speech.tsx'
import { Reading } from './Reading.tsx'
import { SoundContext } from './sound.ts'
import { Speaking } from './Speaking.tsx'
import { PLAIN, Portrait, Stage, type Mood, type Staging } from './story.tsx'

export interface Answer {
  answer: string
  correct: boolean
  assisted: boolean
  retry: boolean
  /** In a list of words, the ones asked this time. */
  words?: string[]
}

export interface StepProps<T extends Step = Step> {
  step: T
  /** Language being learnt. */
  lang: string | undefined
  nextLabel: string
  /** Assessment: one try, no help, and no correction before the end. */
  exam?: boolean
  /** A review: what was already taught is not shown again before the question. */
  known?: boolean
  /** In a list of words, the only ones to ask. */
  words?: readonly string[] | undefined
  /** Place and faces of the lesson. */
  staging?: Staging | undefined
  /** Called at each try. The first one is the one that counts. */
  onAnswer: (answer: Answer) => void
  onNext: () => void
  /** Called when a part begins, from 0: a reply of a dialogue, a question on a text. */
  onPart?: ((part: number) => void) | undefined
}

/** How many parts of a step are shown one after the other. */
export const partsOf = (step: Step) => (step.type === 'dialogue' ? step.lines.filter((l) => l.kind === 'reply').length : step.type === 'reading' ? step.questions.length : 1)

/** Moves the screen reader and the scroll to the result, and plays its sound. `quiet`: it is not an answer of the learner. */
export function Verdict({ mark, neutral = false, title, staging, quiet = false, action, children }: { mark?: '✓' | '✕'; /** Neither right nor wrong. */ neutral?: boolean; title: string; staging?: Staging | undefined; quiet?: boolean; action: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const play = useContext(SoundContext)
  useEffect(() => {
    if (mark && !quiet) play?.(mark === '✓' ? 'right' : 'wrong')
    ref.current?.focus({ preventScroll: true })
    ref.current?.closest('.verdict-box')?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [])
  return (
    <div className={`verdict-box ${neutral ? 'neutral' : mark === '✕' ? 'wrong' : 'right'}`}>
      <div className="verdict">
        <h2 ref={ref} tabIndex={-1}>
          {mark && <span className="sign-mark"><Icon name={mark === '✕' ? 'cross' : 'check'} /></span>}
          {title}
        </h2>
        {staging && <Portrait look={staging.lead} mood={mark === '✕' ? 'huh' : 'grin'} />}
      </div>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

export const Next = ({ label, onNext }: { label: string; onNext: () => void }) => (
  <button type="button" className="primary" onClick={onNext}>
    {label}
  </button>
)

function Explanation({ step, lang, nextLabel, staging, onNext }: StepProps<StepOf<'explanation'>>) {
  return (
    <>
      <div className="says">
        {staging && <Portrait look={staging.lead} mood="talk" />}
        <p>{step.text}</p>
      </div>
      {step.examples && (
        <ul className="examples">
          {step.examples.map((e) => (
            <li key={e.text}>
              <div>
                <b lang={lang}>{e.text}</b>
                <span>{e.translation}</span>
              </div>
              <Listen text={e.text} lang={lang} />
            </li>
          ))}
        </ul>
      )}
      <Next label={nextLabel} onNext={onNext} />
    </>
  )
}

function GapChoice({ step, lang, nextLabel, exam, staging, onAnswer, onNext }: StepProps<StepOf<'gap-choice'>>) {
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
        widest={step.options.reduce((a, o) => (o.text.length > a.length ? o.text : a), '')}
        wrong={option ? !option.correct : false}
        tense={option?.tense ?? null}
        start={step.timeline?.from ?? null}
        lang={lang}
      >
        <p className="muted">{step.translation}</p>
        {/* Not before: it would give the answer, or teach a wrong sentence. */}
        {option?.correct && <Listen text={fullSentence(step.before, option.text, step.after)} lang={lang} />}
      </GapSentence>
      {option ? (
        <Verdict
          key={option.text}
          staging={staging}
          mark={option.correct ? '✓' : '✕'}
          title={option.correct ? 'C’est ça' : 'Pas tout à fait'}
          action={option.correct ? <Next label={nextLabel} onNext={onNext} /> : <Next label="Réessayer" onNext={() => setChosen(null)} />}
        >
          {option.feedback}
        </Verdict>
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

/** A scene: one line at a time, and the other person reacts to what the learner says. */
function Dialogue({ step, lang, nextLabel, exam, staging = PLAIN, onAnswer, onNext, onPart }: StepProps<StepOf<'dialogue'>>) {
  const { lines } = step
  const nextReply = (from: number) => lines.findIndex((l, i) => i >= from && l.kind === 'reply')
  const [at, setAt] = useState(() => nextReply(0))
  const [chosen, setChosen] = useState<string | null>(null)
  const [tried, setTried] = useState<string[]>([])
  /** One mistake anywhere is the answer that counts, as in a line of moves. */
  const failed = useRef(false)
  const [replay, setReplay] = useState(false)
  const prompt = useRef<HTMLParagraphElement>(null)
  const first = useRef(true)
  useEffect(() => {
    /* The button that was pressed is gone: move to what has to be said now. */
    if (!first.current) {
      prompt.current?.focus({ preventScroll: true })
      scrollTo(0, 0)
    }
    first.current = false
    onPart?.(lines.slice(0, at).filter((l) => l.kind === 'reply').length)
  }, [at])

  if (replay) return <Replay step={step} lang={lang} nextLabel={nextLabel} staging={staging} onNext={onNext} />
  const line = lines[at]
  if (line?.kind !== 'reply') return null
  const option = line.options.find((o) => o.text === chosen)
  const following = nextReply(at + 1)
  const isLast = following < 0
  const end = option?.correct ? (isLast ? lines.length : following) : at
  const shown = lines.slice(0, end)
  /** What was said just before the reply numbered `end`. */
  const heard = lines.slice(shown.findLastIndex((l) => l.kind === 'reply') + 1, end).flatMap((l) => (l.kind === 'said' ? [l] : []))
  const speaker = (heard[0] ?? lines.find((l) => l.kind === 'said'))?.speaker ?? ''
  const { voice } = staging.lookOf(speaker)
  const mood: Mood = option ? (option.correct ? 'grin' : 'huh') : 'talk'
  const words = option && !option.correct ? staging.react(option.text) : heard.map((l) => l.text).join(' ')
  const advance = () => {
    setAt(following)
    setChosen(null)
    setTried([])
  }

  return (
    <>
      <Stage fit place={staging.place} look={staging.lookOf(speaker)} mood={mood} bubble={words ? { name: speaker, text: words, lang, action: <Listen text={words} lang={lang} by={voice} brief /> } : null} />
      {shown.length > 0 && (
        <details className="transcript">
          <summary>Relire et traduire<Icon name="down" /></summary>
          <ol>
            {shown.map((l, i) => {
              const text = l.kind === 'reply' ? l.options.find((o) => o.correct)!.text : l.text
              return (
                <li key={i} className={l.kind === 'reply' ? 'mine' : undefined}>
                  <div>
                    <small>{l.kind === 'reply' ? 'Vous' : l.speaker}</small>
                    <b lang={lang}>{text}</b>
                    {l.kind === 'said' && <span>{l.translation}</span>}
                  </div>
                  <Listen text={text} lang={lang} by={l.kind === 'said' ? staging.lookOf(l.speaker).voice : undefined} />
                </li>
              )
            })}
          </ol>
        </details>
      )}
      {option ? (
        <Verdict
          key={`${at}${option.text}`}
          mark={option.correct ? '✓' : '✕'}
          title={option.correct ? 'C’est ça' : 'Pas tout à fait'}
          action={
            !option.correct ? <Next label="Le dire autrement" onNext={() => setChosen(null)} />
            : isLast ? (
              <>
                <Next label={nextLabel} onNext={onNext} />
                <button type="button" className="secondary" onClick={() => setReplay(true)}><Icon name="mic" />Rejouer à voix haute</button>
              </>
            )
            : <Next label="Continuer la conversation" onNext={advance} />
          }
        >
          <span className="spoken">
            <span>{'«\u00a0'}<b lang={lang}>{option.text}</b>{'\u00a0»'}</span>
            {option.correct && <Listen text={option.text} lang={lang} />}
          </span>
          {option.feedback}
        </Verdict>
      ) : (
        <div className="turn">
          {at === nextReply(0) && <p className="context">{step.context}</p>}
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

/**
 * The same scene, said this time: the other person speaks, the learner answers from memory, then sees the reply.
 * Nothing is saved: the dialogue is already done. « Je ne peux pas parler maintenant » leaves the scene.
 */
export function Replay({ step: { lines }, lang, nextLabel, staging, onNext, onPart }: Pick<StepProps<StepOf<'dialogue'>>, 'step' | 'lang' | 'nextLabel' | 'onNext' | 'onPart'> & { staging: Staging }) {
  const speech = useContext(SpeechContext)
  const replies = lines.flatMap((l, i) => (l.kind === 'reply' ? [{ ...l, i }] : []))
  const [turn, setTurn] = useState(0)
  const left = useRef(false)
  const reply = replies[turn]!
  const heard = lines.slice(turn ? replies[turn - 1]!.i + 1 : 0, reply.i).flatMap((l) => (l.kind === 'said' ? [l] : []))
  const speaker = (heard[0] ?? lines.find((l) => l.kind === 'said'))?.speaker ?? ''
  const words = heard.map((l) => l.text).join(' ')
  const { voice } = staging.lookOf(speaker)
  useEffect(() => onPart?.(turn), [turn])
  useEffect(() => {
    scrollTo(0, 0)
    if (words) speech?.say(words, voice).catch(console.error)
    return () => speech?.stop()
    /* Opened directly, the voice may come after the scene. */
  }, [turn, speech])
  const isLast = turn === replies.length - 1
  return (
    <>
      <Stage fit place={staging.place} look={staging.lookOf(speaker)} mood="talk" bubble={words ? { name: speaker, text: words, lang, action: <Listen text={words} lang={lang} by={voice} brief /> } : null} />
      <Speaking
        key={turn}
        step={{ id: String(turn), type: 'speaking', text: reply.options.find((o) => o.correct)!.text, translation: reply.prompt, tip: '', recall: true }}
        lang={lang}
        nextLabel={isLast ? nextLabel : 'Continuer'}
        onAnswer={(a) => (left.current = a.answer === 'skipped')}
        onNext={() => (isLast || left.current ? onNext() : setTurn(turn + 1))}
      />
    </>
  )
}

/**
 * One sentence to hear, one question, one try: the text is shown right after.
 * Without a voice, or on demand, the text is shown first. The answer is then `assisted`: never a listening mistake.
 */
function Listening({ step, lang, nextLabel, exam, staging = PLAIN, onAnswer, onNext }: StepProps<StepOf<'listening'>>) {
  const [read, setRead] = useState(false)
  const [failed, setFailed] = useState(false)
  const [begun, setBegun] = useState(false)
  const [chosen, setChosen] = useState<string | null>(null)
  const question = useRef<HTMLParagraphElement>(null)
  const { speaker } = step
  const voice = speaker ? staging.lookOf(speaker).voice : undefined
  const { speech, state, play } = usePlay(step.text, () => {
    setFailed(true)
    setRead(true)
  }, voice)
  /* Once read, it stays read: a voice that arrives later must not hide the text again. */
  useEffect(() => {
    if (speech === null) setRead(true)
  }, [speech])
  const written = read || speech === null
  /* An assessment never shows the text: reading is another question. */
  const skip = () => {
    speech?.stop()
    onAnswer({ answer: SKIPPED, correct: false, assisted: true, retry: false })
    onNext()
  }
  const option = step.options.find((o) => o.text === chosen)
  const mood: Mood = option ? (option.correct ? 'grin' : 'huh') : 'talk'
  const said = { name: speaker ?? 'Annonce', text: step.text, lang, action: <Listen text={step.text} lang={lang} by={voice} brief /> }
  return (
    <>
      <Stage
        fit
        place={staging.place}
        look={speaker ? staging.lookOf(speaker) : null}
        mood={mood}
        bubble={option ? said : { ...said, text: written && !exam ? step.text : '…', action: null }}
        later={said}
      />
      <p className="context">{step.context}</p>
      <p className="prompt" ref={question} tabIndex={-1}><b>{step.question}</b></p>
      {option ? (
        <Verdict
          mark={option.correct ? '✓' : '✕'}
          title={option.correct ? 'C’est ça' : 'Pas tout à fait'}
          action={<Next label={nextLabel} onNext={onNext} />}
        >
          <span className="meaning">{`«\u00a0${step.translation}\u00a0»`}</span>
          {option.feedback}
          {written && <span className="aside">Vous avez lu la phrase au lieu de l’entendre : cette réponse ne change pas votre progression.</span>}
        </Verdict>
      ) : (
        <div className="turn">
          {written && exam ? (
            <>
              <p className="muted" role="status">{failed ? 'La voix n’a pas marché.' : 'Cet appareil n’a pas de voix pour cette langue.'} Les questions à écouter ne compteront pas.</p>
              <button type="button" className="primary" onClick={skip}>Passer l’écoute</button>
            </>
          ) : written ? (
            <p className="muted" role="status">{failed ? 'La voix n’a pas marché. Voici le texte.' : speech === null ? 'Cet appareil n’a pas de voix pour cette langue. Voici le texte.' : 'Voici le texte. Vous pourrez l’écouter après votre réponse.'}</p>
          ) : (
            <button type="button" className={begun ? 'secondary' : 'primary'} disabled={!speech} onClick={() => { setBegun(true); play() }}>
              <Icon name={state === 'playing' ? 'stop' : 'listen'} />
              {!speech ? 'On cherche la voix…' : state === 'playing' ? 'Arrêter' : begun ? 'Réécouter' : 'Écouter'}
            </button>
          )}
          {/* The question comes first: it says what to listen for. The answers come once there is something to answer. */}
          {(exam ? begun && !written : begun || written) && (
            <div className={`choices${step.reply ? ' long' : ''}`} lang={step.reply ? lang : undefined}>
              {step.options.map((o) => (
                <button
                  key={o.text}
                  type="button"
                  className="secondary"
                  onClick={() => {
                    onAnswer({ answer: o.text, correct: o.correct, assisted: written, retry: false })
                    if (exam) {
                      speech?.stop()
                      return onNext()
                    }
                    setChosen(o.text)
                  }}
                >
                  {o.text}
                </button>
              ))}
            </div>
          )}
          {!written && (
            <button type="button" className="link" onClick={exam ? skip : () => { speech?.stop(); setRead(true); question.current?.focus({ preventScroll: true }) }}>Je ne peux pas écouter maintenant</button>
          )}
        </div>
      )}
    </>
  )
}

/** Answer to something that could not be heard: neither right nor wrong. */
export const SKIPPED = 'skipped'

/**
 * One sound to recognise, one try, then the words to compare as often as one likes.
 * Reading would give the answer: without a voice, or on demand, nothing is asked. The answer is `assisted`, and only teaches.
 */
function Sounds({ step, lang, nextLabel, onAnswer, onNext }: StepProps<StepOf<'sounds'>>) {
  const [begun, setBegun] = useState(false)
  const [chosen, setChosen] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  /** A voice can fail after the answer: only the first one counts. */
  const answered = useRef(false)
  const answer = (text: string, correct: boolean) => {
    if (answered.current) return
    answered.current = true
    onAnswer({ answer: text, correct, assisted: text === SKIPPED, retry: false })
    setChosen(text)
  }
  const skip = () => answer(SKIPPED, false)
  const { speech, state, play } = usePlay(step.text, () => {
    if (!answered.current) setFailed(true)
    skip()
  })
  const right = step.options.find((o) => o.correct)!
  const option = step.options.find((o) => o.text === chosen)
  const words = step.options.every((o) => o.translation)
  if (chosen)
    return (
      <>
        <p className="prompt"><b>{step.question}</b></p>
        <Verdict
          {...(option && { mark: option.correct ? '✓' : '✕' })}
          title={!option ? 'La réponse' : option.correct ? 'C’est ça' : 'Pas tout à fait'}
          action={<Next label={nextLabel} onNext={onNext} />}
        >
          {/* The right one first: it is the one that was heard. */}
          <span className="compare">
            {(words ? [right, ...step.options.filter((o) => o !== right)] : [step]).map((o) => (
              <span key={o.text}><span><b lang={lang}>{o.text}</b> {o.translation}</span><Listen text={o.text} lang={lang} /></span>
            ))}
          </span>
          {(option ?? right).feedback}
          {!option && <span className="aside">{failed ? 'La voix n’a pas marché.' : speech === null ? 'Cet appareil n’a pas de voix pour cette langue.' : 'Vous pourrez réécouter ces sons dans «\u00a0S’entraîner\u00a0».'} Cela ne change pas votre progression.</span>}
        </Verdict>
      </>
    )
  return (
    <>
      <p className="prompt"><b>{step.question}</b></p>
      <div className="turn">
        {speech === null ? (
          <>
            <p className="muted" role="status">Cet appareil n’a pas de voix pour cette langue.</p>
            <button type="button" className="primary" onClick={skip}>Voir la réponse</button>
          </>
        ) : (
          <>
            <button type="button" className={begun ? 'secondary' : 'primary'} disabled={!speech} onClick={() => { setBegun(true); play() }}>
              <Icon name={state === 'playing' ? 'stop' : 'listen'} />
              {!speech ? 'On cherche la voix…' : state === 'playing' ? 'Arrêter' : begun ? 'Réécouter' : 'Écouter'}
            </button>
            {begun && (
              <div className="choices" lang={words ? lang : undefined}>
                {step.options.map((o) => (
                  <button
                    key={o.text}
                    type="button"
                    className="secondary"
                    onClick={() => {
                      speech?.stop()
                      answer(o.text, o.correct)
                    }}
                  >
                    {o.text}
                  </button>
                ))}
              </div>
            )}
            <button type="button" className="link" onClick={() => { speech?.stop(); skip() }}>Je ne peux pas écouter maintenant</button>
          </>
        )}
      </div>
    </>
  )
}

type Word = StepOf<'words'>['words'][number]
interface WordQuestion {
  word: Word
  /** From the language being learnt, or towards it. */
  way: 'from' | 'to'
  /** Heard instead of read, if there is a voice. Never the first one: reading comes before hearing. */
  ear: boolean
  options: Word[]
}
const EXAM_WORDS = 3

const shuffled = <T,>(list: readonly T[]) => list.map((item) => ({ item, at: Math.random() })).toSorted((a, b) => a.at - b.at).map(({ item }) => item)
/** `from`: 0 or 1, the way of the first question. Always the same one, a word reviewed alone would never be asked the other way. */
const questionsOf = (words: readonly Word[], asked: readonly Word[], from: number): WordQuestion[] =>
  shuffled(asked).map((word, i) => ({ word, way: (i + from) % 2 ? 'to' : 'from', ear: i > 0 && (i + from) % 2 === 0, options: shuffled([word, ...shuffled(words.filter((w) => w !== word)).slice(0, 3)]) }))

const WordList = ({ words, lang }: { words: readonly Word[]; lang: string | undefined }) => (
  <ul className="examples">
    {words.map((w) => (
      <li key={w.text}>
        <div>
          <b lang={lang}>{w.text}</b>
          <span>{w.translation}</span>
          {w.note && <small>{w.note}</small>}
        </div>
        <Listen text={w.text} lang={lang} />
      </li>
    ))}
  </ul>
)

/** The list first, then one question per word, or per word to review. A missed word comes back at the end. */
function Words({ step, lang, nextLabel, exam, known, words: only, staging, onAnswer, onNext }: StepProps<StepOf<'words'>>) {
  const [begun, setBegun] = useState(Boolean(exam || known))
  const [all] = useState(() => questionsOf(step.words, only ? step.words.filter((w) => only.includes(w.text)) : step.words, known && Math.random() < 0.5 ? 1 : 0).slice(0, exam ? EXAM_WORDS : undefined))
  const [queue, setQueue] = useState(all)
  const [chosen, setChosen] = useState<Word | null>(null)
  /** One mistake anywhere is the answer that counts, as in a dialogue. */
  const failed = useRef(false)
  const speech = useContext(SpeechContext)
  /** The question shown in letters, because the learner asked for it or the voice failed. Reading is a full exercise here. */
  const [read, setRead] = useState<WordQuestion | null>(null)
  const asked = useRef<HTMLParagraphElement>(null)
  const question = queue[0]
  const first = useRef(question)
  useEffect(() => {
    if (!begun || question === first.current && (exam || known)) return
    asked.current?.focus({ preventScroll: true })
    scrollTo(0, 0)
  }, [begun, question, exam, known])

  if (!begun)
    return (
      <>
        <div className="says">
          {staging && <Portrait look={staging.lead} mood="talk" />}
          <p>{step.text}</p>
        </div>
        <WordList words={step.words} lang={lang} />
        <Next label="Je m’entraîne" onNext={() => setBegun(true)} />
      </>
    )
  if (!question) return null

  const { word, way, options } = question
  const heard = question.ear && Boolean(speech) && !exam && !chosen && read !== question
  const shown = (w: Word) => (way === 'from' ? w.translation : w.text)
  const right = chosen === word
  const rest = right ? queue.slice(1) : [...queue.slice(1), question]
  const answer = (w: Word) => {
    const correct = w === word
    const last = correct && queue.length === 1
    if (!correct || last) onAnswer({ answer: `${word.text} → ${shown(w)}`, correct, assisted: false, retry: failed.current, words: all.map((q) => q.word.text) })
    if (exam) return !correct || last ? onNext() : setQueue(queue.slice(1))
    if (!correct) failed.current = true
    setChosen(w)
  }
  return (
    <>
      <p ref={asked} className="prompt" tabIndex={-1}>
        {heard ? 'Que veut dire le mot que vous entendez ?' : way === 'from' ? 'Que veut dire ce mot ?' : 'Comment dit-on ?'}
        {!exam && <span className="muted">{queue.length > 1 ? ` Encore ${queue.length} mots.` : ' Dernier mot.'}</span>}
      </p>
      <div className="zone">
        {!heard && <p className="sentence" lang={way === 'from' ? lang : undefined}>{way === 'from' ? word.text : word.translation}</p>}
        {way === 'from' && !chosen && <Listen text={word.text} lang={lang} brief onFail={() => setRead(question)} />}
        {heard && <button type="button" className="link" onClick={() => { setRead(question); asked.current?.focus({ preventScroll: true }) }}>Lire le mot</button>}
      </div>
      {chosen ? (
        <Verdict
          staging={staging}
          mark={right ? '✓' : '✕'}
          title={right ? 'C’est ça' : 'Pas tout à fait'}
          action={
            <>
              <WordList words={right ? [word] : [word, chosen]} lang={lang} />
              <Next label={rest.length ? 'Mot suivant' : nextLabel} onNext={() => { if (!rest.length) return onNext(); setQueue(rest); setChosen(null) }} />
            </>
          }
        >
          {right ? null : 'Ce mot reviendra à la fin.'}
        </Verdict>
      ) : (
        <div className="choices" lang={way === 'to' ? lang : undefined}>
          {options.map((w) => <button key={w.text} type="button" className="secondary" onClick={() => answer(w)}>{shown(w)}</button>)}
        </div>
      )}
    </>
  )
}

type Squares = ReturnType<typeof squaresOf>

/** A position to look at. Nothing can be played. */
export function ChessPosition({ fen, arrows, moves, look, side = 'w' }: { fen: string; arrows: readonly string[]; /** A piece: its squares get a dot. */ moves?: string | undefined; look?: readonly string[] | undefined; side?: 'w' | 'b' | undefined }) {
  const shown = useMemo(() => (moves ? reachOf(fen, moves) : []), [fen, moves])
  const { cells, checked } = useMemo(() => position(fen), [fen])
  return (
    <Board
      cells={cells}
      side={side}
      turn={null}
      targetsFrom={() => []}
      onMove={() => {}}
      checked={checked}
      held={(moves as Squares[number] | undefined) ?? null}
      shown={shown}
      look={(look as Squares | undefined) ?? []}
      traces={arrows.map((a) => ({ ...toBoardMove(a), animated: true }))}
    />
  )
}

/* The text comes first: under the board, it would be hidden by the button. */
const ChessExplanation = ({ step, nextLabel, onNext }: StepProps<StepOf<'chess-explanation'>>) => (
  <>
    <p className="brief">{step.text}</p>
    <ChessPosition fen={step.fen} arrows={step.arrows ?? []} moves={step.moves} look={step.look} side={step.view} />
    <Next label={nextLabel} onNext={onNext} />
  </>
)

const EMPTY: ReadonlySet<string> = new Set()

/** Squares to touch, then one check: the rules give the answer. */
function ChessSquares({ step, nextLabel, exam, onAnswer, onNext }: StepProps<StepOf<'chess-squares'>>) {
  const right = useMemo(() => squaresOf(step), [step])
  const { cells, checked } = useMemo(() => position(step.fen), [step.fen])
  const [marks, setMarks] = useState<ReadonlySet<string>>(EMPTY)
  const [verdict, setVerdict] = useState<'right' | 'wrong' | null>(null)
  const [tries, setTries] = useState(0)
  const missed = right.filter((s) => !marks.has(s))
  const extra = [...marks].filter((s) => !(right as string[]).includes(s)).toSorted()
  const answer = () => {
    const correct = !missed.length && !extra.length
    onAnswer({ answer: [...right.filter((s) => marks.has(s)), ...extra].join(' '), correct, assisted: false, retry: tries > 0 })
    if (exam) return onNext()
    setTries(tries + 1)
    setVerdict(correct ? 'right' : 'wrong')
  }
  const wrong = verdict === 'wrong'
  return (
    <>
      <p className="brief task">{step.prompt}</p>
      <Board
        cells={cells}
        side={step.view ?? 'w'}
        turn={null}
        held={(step.square as Squares[number] | undefined) ?? null}
        targetsFrom={() => []}
        onMove={() => {}}
        checked={checked}
        marks={marks as ReadonlySet<never>}
        missed={wrong ? missed : []}
        extra={wrong ? (extra as never[]) : []}
        onMark={verdict ? undefined : (s) => setMarks((all) => new Set(all.has(s) ? [...all].filter((o) => o !== s) : [...all, s]))}
      />
      {verdict ? (
        <Verdict
          key={tries}
          mark={wrong ? '✕' : '✓'}
          title={wrong ? 'Pas tout à fait' : 'C’est ça'}
          action={wrong ? <Next label="Réessayer" onNext={() => { setMarks(EMPTY); setVerdict(null) }} /> : <Next label={nextLabel} onNext={onNext} />}
        >
          {wrong ? (
            <>
              {/* The board shows which ones. */}
              <b>{[missed.length && `Il manque ${missed.length > 1 ? `${missed.length} cases` : 'une case'}, en pointillés.`, extra.length && (extra.length > 1 ? `${extra.length} cases sont en trop, barrées.` : 'Une case est en trop, barrée.')].filter(Boolean).join(' ')}</b> {step.hint}
            </>
          ) : step.success}
        </Verdict>
      ) : (
        <>
          <p className="hidden" role="status">{marks.size > 0 && `${marks.size} ${marks.size > 1 ? 'cases touchées' : 'case touchée'}`}</p>
          {/* Until then, the button says what to do on the board. */}
          <button type="button" className="primary" disabled={!marks.size} onClick={answer}>{marks.size ? 'Vérifier' : step.ask === 'reach' ? 'Touchez les cases du plateau' : 'Touchez les pièces du plateau'}</button>
        </>
      )}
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
  const { cells, turn, checked, targetsFrom } = useMemo(() => position(step.fen, played), [step.fen, played])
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

  const back = () => {
    const before = played.slice(0, -1)
    setPlayed(before)
    /* Back to the explanation of the previous reply, if there was one. */
    const previous = step.moves[before.length / 2 - 1]
    setOutcome(previous ? { kind: 'right', move: previous.play, reply: previous.reply ?? null, after: previous.after ?? null, finished: false } : null)
  }

  const story = !exam && !waiting && !solved && outcome?.kind === 'right' ? outcome.after : null
  const last = played.at(-1)
  const traces: BoardTrace[] = wrong
    ? [{ ...toBoardMove(wrong.move), animated: true }, ...(wrong.punishment ? [{ ...wrong.punishment, hollow: true }] : [])]
    : played.slice(-2).map((uci, i, shown) => ({
        ...toBoardMove(uci),
        hollow: (played.length - shown.length + i) % 2 === 1,
        animated: i === shown.length - 1,
      }))

  const legend = traces.some((t) => t.hollow) && (
    <span className="moves" aria-hidden="true">
      <span><MoveMark />{names.player}</span>
      <span><MoveMark hollow />{names.other}{wrong ? ', s’ils répondent' : ''}</span>
    </span>
  )

  return (
    <>
      {/* One place says what to do now: the goal, then what the reply changed. */}
      <div role="status">
        {story ? (
          <p className="brief">{story}</p>
        ) : (
          <p className="brief task">
            {/* The correction needs the room under the board: what the arrows mean goes above it. */}
            <small>{((wrong || solved) && legend) || <><i className={`disc ${side}`} />Vous avez les {side === 'w' ? 'Blancs' : 'Noirs'}</>}</small>
            {step.prompt}
          </p>
        )}
      </div>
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
      {!wrong && !solved && legend}
      {wrong ? (
        <Verdict key={`${played.length}${wrong.move}`} mark="✕" title={step.goal === 'plan' ? 'Pas ce coup-là' : 'Il y a mieux'} action={<Next label="Reprendre le coup" onNext={back} />}>
          {wrong.feedback}
        </Verdict>
      ) : solved ? (
        <Verdict mark="✓" quiet={!outcome} title={failed.current && !outcome ? 'La solution' : 'Bien vu'} action={<Next label={nextLabel} onNext={onNext} />}>
          {step.success}
        </Verdict>
      ) : !story && (
        <div role="status" className="hints">
          {waiting ? (
            <p>{exam ? 'L’adversaire répond.' : 'Bon coup. L’adversaire répond.'}</p>
          ) : outcome?.kind === 'right' ? (
            <p>À vous de jouer.</p>
          ) : hints === 0 ? (
            <p className="muted">Touchez une pièce, puis sa case d’arrivée.</p>
          ) : (
            step.hints.slice(0, hints).map((h, i) => (
              <p key={h}>
                <b>Indice {i + 1}.</b> {h}
              </p>
            ))
          )}
        </div>
      )}
      {!wrong && !solved && !exam && (
        <div className="row">
          {played.length === 0 && hints < step.hints.length && (
            <button type="button" className="secondary" onClick={() => setHints(hints + 1)}>
              <Icon name="hint" />
              {hints ? 'Autre indice' : 'Indice'}
            </button>
          )}
          {!waiting && (
            <button type="button" className="secondary" onClick={showSolution}>
              <Icon name="show" />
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
  words: Words,
  listening: Listening,
  speaking: Speaking,
  sounds: Sounds,
  reading: Reading,
  'chess-explanation': ChessExplanation,
  'chess-squares': ChessSquares,
  'chess-line': ChessLine,
}

export function StepView(props: StepProps) {
  const View = VIEWS[props.step.type] as ComponentType<StepProps>
  return <View {...props} />
}
