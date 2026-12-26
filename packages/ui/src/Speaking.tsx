import type { StepOf } from '@opentrame/schema'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Icon } from './Icon.tsx'
import { SpeechContext } from './Speech.tsx'
import type { StepProps } from './steps.tsx'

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
  /** Ends by itself after a silence. `take` is null when nobody spoke, and fails without a microphone. */
  record: (on: { onStart: () => void; onLevel: (level: number) => void }) => { take: Promise<Take | null>; finish: () => void; cancel: () => void }
}

export const MicContext = createContext<Mic | null>(null)

export interface Remark {
  word: string
  advice: string
}
/** Someone who listens and says which sounds to work on. Null unless the learner asked for it: the voice leaves the device. */
export interface Coach {
  correct: (sound: Blob, sentence: string, signal: AbortSignal) => Promise<{ remarks: readonly Remark[]; more: boolean }>
  /** The reason of a failure, for the learner. */
  explain: (error: unknown) => string
}
export const CoachContext = createContext<Coach | null>(null)

type Advice = { wait: true } | { problem: string } | Awaited<ReturnType<Coach['correct']>>

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))

/**
 * Listen, repeat, compare. Nothing is judged: the answer is always `assisted`, so it never changes what is known.
 * With a coach, sounds to work on are shown after a take. They are advice, never a mark.
 * `said`: with the microphone. `aloud`: without. `skipped`: cannot speak now, the only one that is not `correct`.
 */
export function Speaking({ step, lang, nextLabel, onAnswer, onNext }: StepProps<StepOf<'speaking'>>) {
  const speech = useContext(SpeechContext)
  const mic = useContext(MicContext)
  const coach = useContext(CoachContext)
  const [state, setState] = useState<'idle' | 'ask' | 'opening' | 'record' | 'play'>('idle')
  const [message, setMessage] = useState('')
  const [take, setTake] = useState<Take | null>(null)
  const [advice, setAdvice] = useState<Advice | null>(null)
  const asking = useRef<AbortController | null>(null)
  const [level, setLevel] = useState(0)
  /** What comes next in the exercise: it is the button in colour. */
  const [heard, setHeard] = useState(false)
  const [compared, setCompared] = useState(false)
  const [blocked, setBlocked] = useState(!mic)
  /** Changes at each action: what was started before no longer writes on the screen. */
  const run = useRef(0)
  const now = useRef<{ take: Take | null; recording: ReturnType<Mic['record']> | null; speech: typeof speech }>({ take: null, recording: null, speech })
  now.current.speech = speech
  const answered = useRef(false)
  const compare = useRef<HTMLButtonElement>(null)

  const hush = () => {
    run.current++
    now.current.recording?.cancel()
    now.current.recording = null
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

  /** On its own: listening to oneself or going on never waits for it. */
  const correct = async (own: Take) => {
    if (!coach) return
    asking.current?.abort()
    const mine = (asking.current = new AbortController())
    setAdvice({ wait: true })
    let result: Advice
    try {
      result = await coach.correct(await own.sound(), step.text, mine.signal)
    } catch (e) {
      if (mine.signal.aborted) return
      result = { problem: coach.explain(e) }
    }
    if (!mine.signal.aborted) setAdvice(result)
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
    forget()
    setCompared(false)
    setLevel(0)
    setMessage('Le micro s’ouvre…')
    setState('opening')
    const recording = mic.record({
      onStart: () => {
        if (mine !== run.current) return
        setMessage('À vous. L’enregistrement s’arrête tout seul.')
        setState('record')
      },
      onLevel: (l) => mine === run.current && setLevel(l),
    })
    now.current.recording = recording
    try {
      const own = await recording.take
      if (mine !== run.current) return own?.forget()
      now.current.recording = null
      setState('idle')
      if (!own) return setMessage('On n’a rien entendu. Parlez un peu plus près du téléphone.')
      now.current.take = own
      setTake(own)
      setMessage(speech ? 'Écoutez le modèle, puis vous.' : 'C’est enregistré.')
      answer('said')
      void correct(own)
    } catch (e) {
      console.warn(e)
      if (mine !== run.current) return
      now.current.recording = null
      setBlocked(true)
      setMessage('')
      setState('idle')
    }
  }
  useEffect(() => {
    if (take) compare.current?.focus({ preventScroll: true })
  }, [take])

  const busy = state === 'opening' || state === 'record'
  const go = (how: 'said' | 'aloud' | 'skipped') => {
    hush()
    answer(how)
    onNext()
  }
  return (
    <>
      {step.context && <p className="context">{step.context}</p>}
      <div>
        <p className="sentence" lang={lang}>{step.text}</p>
        <p className="muted">{step.translation}</p>
      </div>
      <p className="hint"><Icon name="hint" />{step.tip}</p>

      {state === 'ask' ? (
        <div className="mic-ask">
          <h2>{coach ? 'Votre voix sera envoyée' : 'Votre voix reste ici'}</h2>
          <p>{coach ? 'Vous avez activé la correction : chaque phrase enregistrée part chez OpenAI. Sur ce téléphone, elle s’efface à la phrase suivante.' : 'Pour vous réécouter, il faut le micro. Rien n’est envoyé ni gardé : l’enregistrement s’efface à la phrase suivante.'}</p>
          <button type="button" className="primary" autoFocus onClick={record}>Utiliser le micro</button>
          <button type="button" className="secondary" onClick={() => { setBlocked(true); setState('idle') }}>Continuer sans micro</button>
        </div>
      ) : (
        <div className="turn">
          {state === 'record' && <div className="mic-level" aria-hidden="true"><i style={{ width: `${Math.min(100, level * 400)}%` }} /></div>}
          {take && !busy && <div className="wave" aria-hidden="true">{take.bars.map((h, i) => <i key={i} style={{ height: `${Math.max(5, h * 100)}%` }} />)}</div>}
          <p className="muted" role="status">{blocked && !take ? 'Sans micro, dites la phrase à voix haute, puis continuez.' : message || (coach && !take && !blocked ? 'Votre phrase sera envoyée à OpenAI pour la correction.' : '')}</p>
          {take && !busy && advice && <Correction advice={advice} lang={lang} say={speech ? (word) => void play(word, null) : null} retry={() => void correct(take)} />}
          {take && !busy ? (
            <>
              <button ref={compare} type="button" className={compared && state !== 'play' ? 'secondary' : 'primary'} onClick={() => (state === 'play' ? stop() : play(step.text, take))}>
                <Icon name={state === 'play' ? 'stop' : 'listen'} />{state === 'play' ? 'Arrêter' : speech ? 'Comparer' : 'Me réécouter'}
              </button>
              <button type="button" className="secondary" onClick={record}><Icon name="mic" />Refaire</button>
              <button type="button" className={compared && state !== 'play' ? 'primary' : 'secondary'} onClick={() => go('said')}>{nextLabel}</button>
            </>
          ) : (
            <>
              {speech && !busy && (
                <button type="button" className={heard ? 'secondary' : 'primary'} onClick={() => (state === 'play' ? stop() : play(step.text, null))}>
                  <Icon name={state === 'play' ? 'stop' : 'listen'} />{state === 'play' ? 'Arrêter' : heard ? 'Réécouter' : 'Écouter'}
                </button>
              )}
              {blocked ? (
                <button type="button" className={heard || !speech ? 'primary' : 'secondary'} onClick={() => go('aloud')}>Je l’ai dite</button>
              ) : (
                <button
                  type="button"
                  className={heard || !speech || busy ? 'primary' : 'secondary'}
                  disabled={state === 'opening'}
                  onClick={() => (state === 'record' ? now.current.recording?.finish() : mic!.known() ? record() : (hush(), setMessage(''), setState('ask')))}
                >
                  <Icon name={state === 'record' ? 'stop' : 'mic'} />{state === 'record' ? 'J’ai fini' : 'Répéter'}
                </button>
              )}
              {!busy && <button type="button" className="link" onClick={() => go('skipped')}>Je ne peux pas parler maintenant</button>}
            </>
          )}
        </div>
      )}
    </>
  )
}

function Correction({ advice, lang, say, retry }: { advice: Advice; lang: string | undefined; say: ((word: string) => void) | null; retry: () => void }) {
  return (
    <section className="coach" aria-label="Correction par l’IA" aria-live="polite">
      <p className="coach-head"><b>Correction</b><span className="tag">IA</span></p>
      {'wait' in advice ? (
        <p>L’IA écoute votre phrase…</p>
      ) : 'problem' in advice ? (
        <>
          <p>{advice.problem} Vous pouvez comparer votre voix au modèle.</p>
          <button type="button" className="link" onClick={retry}>Réessayer la correction</button>
        </>
      ) : advice.remarks.length === 0 ? (
        <p>Aucun son à reprendre n’a été repéré.</p>
      ) : (
        <>
          <ul>
            {advice.remarks.map(({ word, advice: text }) => (
              <li key={word}>
                <span><b lang={lang}>{word}</b><span>{text}</span></span>
                {say && <button type="button" className="hear" aria-label={`Écouter le mot ${word}`} onClick={() => say(word)}><Icon name="listen" /></button>}
              </li>
            ))}
          </ul>
          <p className="muted">{advice.more ? 'Commencez par ces deux mots. ' : ''}L’IA peut se tromper : fiez-vous aussi à votre oreille.</p>
        </>
      )}
    </section>
  )
}
