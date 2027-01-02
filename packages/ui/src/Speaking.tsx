import type { StepOf } from '@libreanglais/schema'
import { createContext, Fragment, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './Icon.tsx'
import { SpeechContext } from './Speech.tsx'
import { Verdict, type StepProps } from './steps.tsx'
import { pause, useTalk } from './talk.ts'

/** One's own voice, kept only until the next one. */
export interface Take {
  /** Heights of the drawing, from 0 to 1. */
  bars: readonly number[]
  /** The sound file, for a correction. */
  sound: () => Promise<Blob>
  play: () => Promise<void>
  stop: () => void
  forget: () => void
}

/** The microphone of the device, given by the app. */
export interface Mic {
  /** It was allowed before: no need to explain again. */
  known: () => boolean
  /** Ends by itself after a silence, unless `held`. `take` is null when nobody spoke, and fails without a microphone. */
  record: (on: { onStart: () => void; onLevel: (level: number) => void; held: () => boolean }) => { take: Promise<Take | null>; finish: () => void; cancel: () => void }
}

export const MicContext = createContext<Mic | null>(null)

/** What was heard in a take. */
export interface Heard {
  /** False when the sentence was not in the take: silence, noise, something else. Then nothing is said about it. */
  recognised: boolean
  /** What was understood, as it was written. Empty when nobody spoke. */
  said: string
  /** The whole sentence. `work`: understood, with a sound to work on. `again`: not understood. `unsure`: neither right nor wrong. */
  words: readonly { text: string; state: 'good' | 'work' | 'again' | 'unsure' }[]
  /** One advice, and the words it is about. Only the words that were not understood, if there are some. */
  remarks: readonly { words: readonly string[]; advice: string }[]
}
/** Someone who listens and says which sounds to work on. Null unless the learner asked for it: the voice leaves the device. */
export interface Coach {
  correct: (sound: Blob, sentence: string, signal: AbortSignal) => Promise<Heard>
  /** The reason of a failure, for the learner. */
  explain: (error: unknown) => string
}
export const CoachContext = createContext<Coach | null>(null)

type Advice = { wait: true } | { problem: string } | (Heard & { fixed: readonly string[]; otherwise: boolean })

/**
 * Listen, repeat, compare. Nothing is judged: the answer is always `assisted`, so it never changes what is known.
 * With a coach, a take is first understood or not, then may have a sound to work on. Still nothing is counted.
 * Said once already, or with `recall`, it is first said from memory: the sentence, its sound and its tip come after.
 * `said`: with the microphone. `aloud`: without. `skipped`: cannot speak now, the only one that is not `correct`.
 */
export function Speaking({ step, lang, known, nextLabel, onAnswer, onNext }: StepProps<StepOf<'speaking'>>) {
  const speech = useContext(SpeechContext)
  const mic = useContext(MicContext)
  const coach = useContext(CoachContext)
  /** Said from memory first: speaking stays the thing to do, even once the sentence is shown. */
  const recalled = step.recall || known === true
  const [hidden, setHidden] = useState(recalled)
  const [screen, setScreen] = useState<'idle' | 'ask' | 'play'>('idle')
  const [message, setMessage] = useState('')
  const [take, setTake] = useState<Take | null>(null)
  const [advice, setAdvice] = useState<Advice | null>(null)
  const asking = useRef<AbortController | null>(null)
  /** Words to say again after the last take: what got better is worth telling. */
  const before = useRef<string[]>([])
  /** What comes next in the exercise: it is the button in colour. */
  const [heard, setHeard] = useState(false)
  const [compared, setCompared] = useState(false)
  const [blocked, setBlocked] = useState(!mic)
  /** The last take was said from memory. */
  const memory = useRef(false)
  /** Changes at each action: what was started before no longer writes on the screen. */
  const run = useRef(0)
  const now = useRef<{ take: Take | null; speech: typeof speech }>({ take: null, speech })
  now.current.speech = speech
  const answered = useRef(false)
  const compare = useRef<HTMLButtonElement>(null)

  const hush = () => {
    run.current++
    talk.cancel()
    now.current.speech?.stop()
    now.current.take?.stop()
    return run.current
  }
  const forget = () => {
    asking.current?.abort()
    setAdvice(null)
    now.current.take?.forget()
    now.current.take = null
    setTake(null)
  }
  useEffect(() => {
    /* The app goes to the background: the microphone closes. */
    const leave = () => {
      if (document.visibilityState !== 'hidden') return
      hush()
      setMessage('')
      setScreen('idle')
    }
    document.addEventListener('visibilitychange', leave)
    return () => {
      document.removeEventListener('visibilitychange', leave)
      hush()
      asking.current?.abort()
      now.current.take?.forget()
    }
  }, [])

  const answer = (how: 'said' | 'aloud' | 'skipped') => {
    if (answered.current) return
    answered.current = true
    onAnswer({ answer: how, correct: how !== 'skipped', assisted: true, retry: false })
  }

  /** Going on never has to wait for it. */
  const correct = async (own: Take) => {
    if (!coach) return
    asking.current?.abort()
    const mine = (asking.current = new AbortController())
    setAdvice({ wait: true })
    let result: Advice
    try {
      const heard = await coach.correct(await own.sound(), step.text, mine.signal)
      /* From memory, a word not heard is another way to say it. Only one, with a wrong sound, is a word to say again. */
      const missed = heard.words.filter((w) => w.state === 'again' || w.state === 'unsure')
      const otherwise = memory.current && (!heard.recognised || missed.length > 1 || missed.some((w) => w.state === 'unsure'))
      const of = (state: string) => heard.words.flatMap((w) => (w.state === state ? [w.text] : []))
      result = { ...heard, fixed: before.current.filter((w) => of('good').includes(w)), otherwise }
      if (!mine.signal.aborted && heard.recognised) before.current = [...of('again'), ...of('work')]
    } catch (e) {
      if (mine.signal.aborted) return
      result = { problem: coach.explain(e) }
    }
    if (mine.signal.aborted) return
    setAdvice(result)
    /* A take without the sentence does not count as said. From memory, another sentence does. */
    if (!('recognised' in result) || result.recognised || (result.otherwise && result.said)) answer('said')
  }

  const play = async (model: string | null, own: Take | null) => {
    const mine = hush()
    setScreen('play')
    try {
      if (model && speech) {
        setMessage(own ? 'Le modèle…' : '')
        await speech.say(model)
        if (mine !== run.current) return
        setHeard(true)
        if (own) await pause(350)
        if (mine !== run.current) return
      }
      if (own) {
        setMessage('Vous…')
        await own.play()
        if (mine !== run.current) return
        setCompared(true)
      }
      setMessage('')
    } catch (e) {
      console.error(e)
      if (mine !== run.current) return
      setMessage('Le son n’a pas marché. Vous pouvez continuer.')
      setCompared(true)
    }
    setScreen('idle')
  }
  const stop = () => {
    hush()
    setMessage('')
    setScreen('idle')
    setCompared(Boolean(take))
  }

  const talk = useTalk({
    mic,
    say: setMessage,
    onStart: () => {
      hush()
      setScreen('idle')
    },
    onTake: (own) => {
      /* The last take stays until this one: a tap by mistake loses nothing. */
      forget()
      setCompared(false)
      if (!own) return setMessage('On n’a rien entendu. Parlez plus près.')
      now.current.take = own
      setTake(own)
      memory.current = hidden
      setHidden(false)
      setMessage(coach ? '' : speech ? 'Écoutez le modèle, puis vous.' : 'C’est enregistré.')
      if (coach) void correct(own)
      else answer('said')
    },
    onFail: () => {
      forget()
      setBlocked(true)
      setMessage('')
    },
    /* With a coach, sending the voice was already agreed. */
    ask: coach ? undefined : () => {
      hush()
      setMessage('')
      setScreen('ask')
    },
  })
  const { busy, record } = talk
  const state = busy ? talk.state : screen
  useEffect(() => {
    if (take) compare.current?.focus({ preventScroll: true })
  }, [take])

  const go = (how: 'said' | 'aloud' | 'skipped') => {
    hush()
    answer(how)
    onNext()
  }
  const shown = take && !busy ? advice : null
  const waiting = shown && 'wait' in shown
  const lost = shown && 'words' in shown && (!shown.recognised || shown.otherwise)
  /** Said from memory, in other words: it can be right too. */
  const other = lost && shown.otherwise ? shown.said : ''
  const heardAs = shown && 'words' in shown && !lost ? shown : null
  const again = heardAs && heardAs.words.some((w) => w.state === 'again')

  const hear = (primary: boolean) => (
    <button ref={compare} type="button" className={primary ? 'primary' : 'secondary'} onClick={() => (state === 'play' ? stop() : play(step.text, take))}>
      <Icon name={state === 'play' ? 'stop' : 'listen'} />{state === 'play' ? 'Arrêter' : speech ? 'Comparer' : 'Me réécouter'}
    </button>
  )
  const redo = (label: string, primary = false) => <button type="button" className={`${primary ? 'primary' : 'secondary'} talk`} {...talk.button}><Icon name="mic" />{label}</button>
  const unheld = talk.tapped && !busy && !blocked && <button type="button" className="link" onClick={() => void record()}>Parler sans rester appuyé</button>
  const model = speech && !hidden && (
    <button key="model" type="button" className={recalled || heard || busy ? 'secondary' : 'primary'} disabled={busy} onClick={() => (state === 'play' ? stop() : play(step.text, null))}>
      <Icon name={state === 'play' ? 'stop' : 'listen'} />{state === 'play' ? 'Arrêter' : heard ? 'Réécouter' : 'Écouter'}
    </button>
  )
  const speak = !blocked && (
    <button
      key="speak"
      type="button"
      className={`${recalled || heard || !speech || busy ? 'primary' : 'secondary'} talk${talk.held ? ' pressed' : ''}`}
      aria-disabled={state === 'opening'}
      {...talk.button}
    >
      <Icon name={state === 'record' && !talk.held ? 'stop' : 'mic'} />{talk.label ?? (mic!.known() ? 'Maintenir pour parler' : hidden ? 'Parler' : 'Répéter')}
    </button>
  )
  const next = (primary: boolean) => <button type="button" className={primary ? 'primary' : 'secondary'} onClick={() => go('said')}>{nextLabel}</button>
  return (
    <>
      {step.context && <p className="context">{step.context}</p>}
      <div>
        {hidden ? <p className="prompt"><b>{step.tip ? 'Dites-le en anglais' : 'À vous, en anglais'}</b></p> : <p className="sentence" lang={lang}>
          {heardAs ? heardAs.words.map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span className={`heard-${w.state}`}>{w.text}</span></Fragment>) : step.text}
        </p>}
        <p className={hidden ? 'sentence' : 'muted'}>{step.translation}</p>
      </div>
      {step.tip && !heardAs && !hidden && <p className="hint"><Icon name="hint" />{step.tip}</p>}

      {state === 'ask' ? (
        <div className="mic-ask">
          <h2>Votre voix reste ici</h2>
          <p>Pour vous réécouter, il faut le micro. Rien n’est envoyé ni gardé : l’enregistrement s’efface à la phrase suivante.</p>
          <button type="button" className="primary" autoFocus onClick={record}>Utiliser le micro</button>
          <button type="button" className="secondary" onClick={() => { setBlocked(true); setScreen('idle') }}>Continuer sans micro</button>
        </div>
      ) : (
        <div className="turn speak">
          {take && !busy && !heardAs && !lost && (
            <div className={waiting ? 'wave scanned' : 'wave'} aria-hidden="true">
              {take.bars.map((h, i) => <i key={i} style={{ height: `${Math.max(5, h * 100)}%`, animationDelay: `${i * 30}ms` }} />)}
            </div>
          )}
          {waiting ? (
            <p className="analysing" role="status"><span className="spinner" aria-hidden="true" />Analyse de votre prononciation…</p>
          ) : (
            <p className="muted" role="status">{blocked && !take ? (hidden ? 'Sans micro, dites la phrase à voix haute, puis regardez le modèle.' : 'Sans micro, dites la phrase à voix haute, puis continuez.') : message}</p>
          )}
          {(lost || heardAs) && unheld}
          {shown && 'problem' in shown && (
            <div className="coach-problem" role="alert">
              <p>{shown.problem} Comparez votre voix au modèle.</p>
              <button type="button" className="link" onClick={() => void correct(take!)}>Réessayer la correction</button>
            </div>
          )}
          {waiting ? (
            <button type="button" className="link" onClick={() => go('said')}>Continuer sans attendre</button>
          ) : other ? (
            <Verdict quiet neutral title="Vous l’avez dit autrement" action={<>{hear(true)}<div className="pair">{redo('Réessayer')}{next(false)}</div></>}>
              On comprend « <span lang={lang}>{other}</span> ». Une autre phrase peut être juste. Comparez-la au modèle.
            </Verdict>
          ) : lost ? (
            <Verdict quiet neutral title="Je n’ai pas reconnu la phrase" action={<>{redo('Maintenir pour réessayer', true)}<div className="pair">{hear(false)}<button type="button" className="secondary" onClick={() => go('skipped')}>Passer</button></div></>}>
              Restez appuyé pendant toute la phrase, un peu plus près du téléphone.
            </Verdict>
          ) : heardAs ? (
            <Result
              key={again ? 'again' : 'good'}
              heard={heardAs}
              lang={lang}
              say={speech ? (word) => void play(word, null) : null}
              actions={again ? <>{redo('Maintenir pour réessayer', true)}<div className="pair">{hear(false)}{next(false)}</div></> : <>{next(true)}<div className="pair">{hear(false)}{redo(heardAs.remarks.length ? 'Réessayer' : 'Refaire')}</div></>}
            />
          ) : take && !busy ? (
            <>
              {hear(!compared || state === 'play')}
              <div className="pair">{redo('Refaire')}{next(compared && state !== 'play')}</div>
              {unheld}
            </>
          ) : (
            <>
              {/* From memory, the button to speak keeps its place when the sentence is shown. */}
              {recalled ? <>{speak}{model}</> : <>{model}{speak}</>}
              {blocked && hidden ? (
                <button type="button" className="primary" onClick={() => setHidden(false)}><Icon name="show" />Voir la phrase</button>
              ) : blocked ? (
                <button type="button" className={heard || !speech ? 'primary' : 'secondary'} onClick={() => go('aloud')}>Je l’ai dite</button>
              ) : hidden && (
                <button type="button" className="secondary" disabled={busy} onClick={() => setHidden(false)}><Icon name="show" />Voir la phrase</button>
              )}
              <Under still={busy} level={state === 'record' ? talk.level : null}>
                <div className="links">
                  {talk.tapped && !blocked && <button type="button" className="link" onClick={() => void record()}>Parler sans rester appuyé</button>}
                  <button type="button" className="link" onClick={() => go('skipped')}>{talk.tapped && !blocked ? 'Passer' : 'Je ne peux pas parler maintenant'}</button>
                </div>
              </Under>
            </>
          )}
        </div>
      )}
    </>
  )
}

/** What is under the button to speak. It keeps its place while one speaks: the button must not move under the finger. */
export const Under = ({ still, level, children }: { still: boolean; /** Null: the microphone is closed. */ level: number | null; children: ReactNode }) => (
  <div className={`under${still ? ' still' : ''}`}>
    {children}
    {level !== null && <div className="mic-level" aria-hidden="true"><i style={{ width: `${Math.min(100, Math.sqrt(level) * 250)}%` }} /></div>}
  </div>
)

/** The same panel as the other exercises. It judges a take, never the learner: nothing is counted. */
function Result({ heard: { words, remarks, fixed }, lang, say, actions }: { heard: Heard & { fixed: readonly string[] }; lang: string | undefined; say: ((word: string) => void) | null; actions: ReactNode }) {
  const names = (list: readonly string[]) => list.map((w) => `«\u00a0${w.replace(/[.,!?;:]+$/, '')}\u00a0»`).join(', ')
  const count = words.filter((w) => w.state === 'again').length
  const work = words.some((w) => w.state === 'work')
  const unsure = words.flatMap((w) => (w.state === 'unsure' ? [w.text] : []))
  return (
    <Verdict
      quiet
      mark={count ? '✕' : '✓'}
      title={count === 0 ? (unsure.length ? 'Presque tout est clair' : work ? 'On vous comprend' : 'C’est bien dit') : count === 1 ? 'Un mot à reprendre' : `${count} mots à reprendre`}
      action={
        <>
          {fixed.length > 0 && <p className="fixed"><Icon name="check" />{names(fixed)} : c’est mieux.</p>}
          {count === 0 && !work && !fixed.length && !unsure.length && <p>Aucun son à reprendre.</p>}
          {count === 0 && work && <p>Pour un accent plus clair, {remarks.length > 1 ? 'deux sons' : 'un son'} à travailler :</p>}
          {remarks.length > 0 && (
            <ul className="remarks">
              {remarks.map(({ words, advice }) => (
                <li key={advice}>
                  <span><b lang={lang}>{words.join(', ')}</b>{advice}</span>
                  {say && <button type="button" className="listen" aria-label={`Écouter le mot ${words[0]}`} onClick={() => say(words[0]!)}><Icon name="listen" /></button>}
                </li>
              ))}
            </ul>
          )}
          {unsure.length > 0 && <p className="fine">Pas bien entendu : {names(unsure)}.</p>}
          {(count > 0 || work) && <p className="fine">L’IA peut se tromper.</p>}
          {actions}
        </>
      }
    >
      {null}
    </Verdict>
  )
}
