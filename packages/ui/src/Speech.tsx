import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Icon } from './Icon.tsx'

/** How a character sounds: the kind of voice, then which one of this kind, from 0. A device with fewer voices uses them again. */
export type Timbre = readonly [kind: 'female' | 'male', which: number]

/** The voices of the device, given by the app. */
export interface Speech {
  /** Ends with the sentence, or when it is stopped. A new sentence stops the previous one. Without `by`, the voice of the models to repeat. */
  say: (text: string, by?: Timbre) => Promise<void>
  stop: () => void
}

/** Null, as in a test or without a voice: no button. Undefined: the device is still looking for a voice. */
export const SpeechContext = createContext<Speech | null | undefined>(null)

/** Plays one sentence, and stops it when it leaves the screen. */
export function usePlay(text: string, onFail?: () => void, by?: Timbre) {
  const speech = useContext(SpeechContext)
  const [state, setState] = useState<'ready' | 'playing' | 'failed'>('ready')
  /** What to stop when this sentence leaves the screen. */
  const playing = useRef<Speech | null>(null)
  useEffect(() => () => {
    playing.current?.stop()
    playing.current = null
  }, [text])

  const play = () => {
    if (!speech) return
    if (state === 'playing') return speech.stop()
    playing.current = speech
    setState('playing')
    const end = (next: 'ready' | 'failed') => {
      playing.current = null
      setState(next)
    }
    speech.say(text, by).then(() => end('ready'), (e: unknown) => {
      console.error(e)
      end('failed')
      onFail?.()
    })
  }
  return { speech, state, play }
}

/** `brief`: the sentence is just before, or must not be given: a screen reader does not say it. `by`: the character who says it. */
export function Listen({ text, lang, brief = false, by, onFail }: { text: string; lang: string | undefined; brief?: boolean; by?: Timbre | undefined; onFail?: () => void }) {
  const { speech, state, play } = usePlay(text, onFail, by)
  /* A character may only answer « … ». */
  if (!speech || !/\p{L}/u.test(text)) return null
  return (
    <button type="button" className="listen" onClick={play}>
      <Icon name={state === 'playing' ? 'stop' : 'listen'} />
      <small role={state === 'failed' ? 'alert' : undefined}>{state === 'playing' ? 'Arrêter' : state === 'failed' ? 'Pas de son' : 'Écouter'}</small>
      {!brief && <small className="hidden" lang={lang}>{text}</small>}
    </button>
  )
}
