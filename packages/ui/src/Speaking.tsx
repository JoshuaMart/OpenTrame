import type { StepOf } from '@opentrame/schema'
import { createContext, Fragment, useContext, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { Icon } from './Icon.tsx'
import { SpeechContext } from './Speech.tsx'
import { Verdict, type StepProps } from './steps.tsx'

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

/** Shorter, it is a tap and not a sentence. */
const TAP_MS = 350
/** The finger often leaves before the last consonant. */
const TAIL_MS = 250
const HOLD = 'À vous. Relâchez à la fin.'
const AUTO = 'À vous. L’enregistrement s’arrête tout seul.'

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))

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
  const [hidden, setHidden] = useState(step.recall || known === true)
  const [state, setState] = useState<'idle' | 'ask' | 'opening' | 'record' | 'play'>('idle')
  const [message, setMessage] = useState('')
  const [take, setTake] = useState<Take | null>(null)
  const [advice, setAdvice] = useState<Advice | null>(null)
  const asking = useRef<AbortController | null>(null)
  /** Words to say again after the last take: what got better is worth telling. */
  const before = useRef<string[]>([])
  const [level, setLevel] = useState(0)
  /** What comes next in the exercise: it is the button in colour. */
  const [heard, setHeard] = useState(false)
  const [compared, setCompared] = useState(false)
  const [blocked, setBlocked] = useState(!mic)
  /** The finger is on the button. On the window, because the button pressed may leave the screen. */
  const [held, setHeld] = useState(false)
  const holding = useRef(false)
  const release = useRef<(() => void) | null>(null)
  /** The coming click is the end of a press. */
  const pressed = useRef(false)
  /** Tapped instead of held: the other way to speak is offered then. */
  const [tapped, setTapped] = useState(false)
  /** The last take was said from memory. */
  const memory = useRef(false)
  /** The microphone is open: what is said now is kept. */
  const started = useRef(false)
  /** Changes at each action: what was started before no longer writes on the screen. */
  const run = useRef(0)
  const now = useRef<{ take: Take | null; recording: ReturnType<Mic['record']> | null; speech: typeof speech }>({ take: null, recording: null, speech })
  now.current.speech = speech
  const answered = useRef(false)
  const compare = useRef<HTMLButtonElement>(null)

  const hush = () => {
    run.current++
    release.current?.()
    now.current.recording?.cancel()
    now.current.recording = null
    now.current.speech?.stop()
    now.current.take?.stop()
    setTapped(false)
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
      setState('idle')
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
    setState('play')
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
    setState('idle')
  }
  const stop = () => {
    hush()
    setMessage('')
    setState('idle')
    setCompared(Boolean(take))
  }

  const record = async () => {
    if (!mic) return
    const mine = hush()
    setLevel(0)
    started.current = false
    setMessage('Le micro s’ouvre…')
    setState('opening')
    const recording = mic.record({
      onStart: () => {
        if (mine !== run.current) return
        started.current = true
        setMessage(holding.current ? HOLD : AUTO)
        setState('record')
      },
      onLevel: (l) => mine === run.current && setLevel(l),
      held: () => holding.current,
    })
    now.current.recording = recording
    try {
      const own = await recording.take
      if (mine !== run.current) return own?.forget()
      now.current.recording = null
      /* The last take stays until this one: a tap by mistake loses nothing. */
      forget()
      setCompared(false)
      setState('idle')
      if (!own) return setMessage('On n’a rien entendu. Parlez un peu plus près du téléphone.')
      now.current.take = own
      setTake(own)
      memory.current = hidden
      setHidden(false)
      setMessage(coach ? '' : speech ? 'Écoutez le modèle, puis vous.' : 'C’est enregistré.')
      if (coach) void correct(own)
      else answer('said')
    } catch (e) {
      console.warn(e)
      if (mine !== run.current) return
      now.current.recording = null
      forget()
      setBlocked(true)
      setMessage('')
      setState('idle')
    }
  }
  const busy = state === 'opening' || state === 'record'
  /**
   * Hold to speak: nothing to guess about where the sentence starts and ends. One button, one gesture: a tap only explains it,
   * and offers the other way to those who cannot hold. A keyboard or a screen reader gives a click alone.
   * The first time, the permission window would take the finger away: then a tap.
   */
  const talk = {
    onPointerDown: (e: PointerEvent) => {
      pressed.current = false
      if (!mic?.known() || busy || e.button !== 0) return
      const start = performance.now()
      void record()
      const mine = run.current
      holding.current = true
      setHeld(true)
      const off = () => {
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', lost)
        release.current = null
        holding.current = false
        setHeld(false)
      }
      const up = () => {
        off()
        /* The screen changed under the finger: its click must not reach what is there now. */
        const swallow = (e: Event) => {
          if ((e as globalThis.MouseEvent).detail === 0) return
          e.stopPropagation()
          e.preventDefault()
          stopWaiting()
        }
        const stopWaiting = () => window.removeEventListener('click', swallow, true)
        window.addEventListener('click', swallow, true)
        setTimeout(stopWaiting, 400)
        if (mine !== run.current) return
        const { recording } = now.current
        if (started.current && performance.now() - start >= TAP_MS) return void pause(TAIL_MS).then(() => recording?.finish())
        hush()
        setState('idle')
        setMessage('Restez appuyé pendant que vous parlez.')
        setTapped(true)
      }
      /* The system took the finger away, and will not say when it leaves: the take ends by itself. */
      const lost = () => {
        off()
        if (mine === run.current) setMessage((m) => (m === HOLD ? AUTO : m))
      }
      release.current = off
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', lost)
      pressed.current = true
    },
    /* A finger also ends with a click: it was already dealt with. A keyboard or a screen reader only gives the click. */
    onClick: (e: MouseEvent) => {
      const done = pressed.current && e.detail > 0
      pressed.current = false
      if (done || state === 'opening') return
      if (state === 'record') now.current.recording?.finish()
      else if (coach || mic!.known()) void record()
      else { hush(); setMessage(''); setState('ask') }
    },
    onContextMenu: (e: MouseEvent) => e.preventDefault(),
  }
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
  const redo = (label: string, primary = false) => <button type="button" className={`${primary ? 'primary' : 'secondary'} talk`} {...talk}><Icon name="mic" />{label}</button>
  const unheld = tapped && !busy && !blocked && <button type="button" className="link" onClick={() => void record()}>Parler sans rester appuyé</button>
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
          <button type="button" className="secondary" onClick={() => { setBlocked(true); setState('idle') }}>Continuer sans micro</button>
        </div>
      ) : (
        <div className="turn">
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
              {redo('Refaire')}
              {next(compared && state !== 'play')}
              {unheld}
            </>
          ) : (
            <>
              {speech && !hidden && (
                <button type="button" className={heard || busy ? 'secondary' : 'primary'} disabled={busy} onClick={() => (state === 'play' ? stop() : play(step.text, null))}>
                  <Icon name={state === 'play' ? 'stop' : 'listen'} />{state === 'play' ? 'Arrêter' : heard ? 'Réécouter' : 'Écouter'}
                </button>
              )}
              {blocked && hidden ? (
                <button type="button" className="primary" onClick={() => setHidden(false)}><Icon name="show" />Voir la phrase</button>
              ) : blocked ? (
                <button type="button" className={heard || !speech ? 'primary' : 'secondary'} onClick={() => go('aloud')}>Je l’ai dite</button>
              ) : (
                <button
                  type="button"
                  className={`${hidden || heard || !speech || busy ? 'primary' : 'secondary'} talk${held ? ' pressed' : ''}`}
                  aria-disabled={state === 'opening'}
                  {...talk}
                >
                  <Icon name={state === 'record' && !held ? 'stop' : 'mic'} />{state === 'opening' ? 'Un instant…' : held ? 'Parlez, puis relâchez' : state === 'record' ? 'J’ai fini' : mic!.known() ? 'Maintenir pour parler' : hidden ? 'Parler' : 'Répéter'}
                </button>
              )}
              {state === 'record' && <div className="mic-level" aria-hidden="true"><i style={{ width: `${Math.min(100, Math.sqrt(level) * 250)}%` }} /></div>}
              {!busy && !blocked && hidden && <button type="button" className="secondary" onClick={() => setHidden(false)}><Icon name="show" />Voir la phrase</button>}
              {unheld}
              {!busy && <button type="button" className="link" onClick={() => go('skipped')}>Je ne peux pas parler maintenant</button>}
            </>
          )}
        </div>
      )}
    </>
  )
}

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
