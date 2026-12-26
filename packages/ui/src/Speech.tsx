import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Icon } from './Icon.tsx'

/** The voice of the device, given by the app. */
export interface Speech {
  /** Ends with the sentence, or when it is stopped. A new sentence stops the previous one. */
  say: (text: string) => Promise<void>
  stop: () => void
}

/** Null, as in a test or without a voice: no button. */
export const SpeechContext = createContext<Speech | null>(null)

/** `brief`: the sentence is just before, a screen reader does not need it again. */
export function Listen({ text, lang, brief = false }: { text: string; lang: string | undefined; brief?: boolean }) {
  const speech = useContext(SpeechContext)
  const [state, setState] = useState<'ready' | 'playing' | 'failed'>('ready')
  /** What to stop when this sentence leaves the screen. */
  const playing = useRef<Speech | null>(null)
  useEffect(() => () => {
    playing.current?.stop()
    playing.current = null
  }, [text])
  /* A character may only answer « … ». */
  if (!speech || !/\p{L}/u.test(text)) return null

  const play = () => {
    if (state === 'playing') return speech.stop()
    playing.current = speech
    setState('playing')
    const end = (next: 'ready' | 'failed') => {
      playing.current = null
      setState(next)
    }
    speech.say(text).then(() => end('ready'), (e: unknown) => {
      console.error(e)
      end('failed')
    })
  }
  return (
    <button type="button" className="listen" onClick={play}>
      <Icon name={state === 'playing' ? 'stop' : 'listen'} />
      <small role={state === 'failed' ? 'alert' : undefined}>{state === 'playing' ? 'Arrêter' : state === 'failed' ? 'Pas de son' : 'Écouter'}</small>
      {!brief && <small className="hidden" lang={lang}>{text}</small>}
    </button>
  )
}
