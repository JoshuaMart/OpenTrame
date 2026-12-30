import { useRef, useState, type Dispatch, type MouseEvent, type PointerEvent, type SetStateAction } from 'react'
import type { Mic, Take } from './Speaking.tsx'

/** Shorter, it is a tap and not a sentence. */
const TAP_MS = 350
/** The finger often leaves before the last consonant. */
const TAIL_MS = 250
const HOLD = 'À vous. Relâchez à la fin.'
const AUTO = 'À vous. L’enregistrement s’arrête tout seul.'

export const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))

interface Options {
  mic: Mic | null
  /** What to tell the learner. */
  say: Dispatch<SetStateAction<string>>
  /** Just before the microphone opens: stop every sound. */
  onStart: () => void
  /** Null when nobody spoke. */
  onTake: (take: Take | null) => void
  onFail: () => void
  /** The first time, to explain before the permission window. Without it, the window opens at once. */
  ask?: (() => void) | undefined
}

/**
 * Hold to speak: nothing to guess about where the sentence starts and ends. One button, one gesture: a tap only explains it,
 * and offers the other way to those who cannot hold. A keyboard or a screen reader gives a click alone.
 * The first time, the permission window would take the finger away: then a tap.
 */
export function useTalk({ mic, say, onStart, onTake, onFail, ask }: Options) {
  const [state, setState] = useState<'idle' | 'opening' | 'record'>('idle')
  const [level, setLevel] = useState(0)
  /** The finger is on the button. On the window, because the button pressed may leave the screen. */
  const [held, setHeld] = useState(false)
  const holding = useRef(false)
  const release = useRef<(() => void) | null>(null)
  /** The coming click is the end of a press. */
  const pressed = useRef(false)
  /** Tapped instead of held: the other way to speak is offered then, until something was said. It must not leave while a button is pressed. */
  const [tapped, setTapped] = useState(false)
  /** The microphone is open: what is said now is kept. */
  const started = useRef(false)
  /** Changes at each action: what was started before no longer writes on the screen. */
  const run = useRef(0)
  const recording = useRef<ReturnType<Mic['record']> | null>(null)

  const cancel = () => {
    run.current++
    release.current?.()
    recording.current?.cancel()
    recording.current = null
    setState('idle')
  }

  const record = async () => {
    if (!mic) return
    cancel()
    onStart()
    const mine = run.current
    setLevel(0)
    started.current = false
    say('Le micro s’ouvre…')
    setState('opening')
    const current = mic.record({
      onStart: () => {
        if (mine !== run.current) return
        started.current = true
        say(holding.current ? HOLD : AUTO)
        setState('record')
      },
      onLevel: (l) => mine === run.current && setLevel(l),
      held: () => holding.current,
    })
    recording.current = current
    try {
      const own = await current.take
      if (mine !== run.current) return own?.forget()
      recording.current = null
      setState('idle')
      if (own) setTapped(false)
      onTake(own)
    } catch (e) {
      console.warn(e)
      if (mine !== run.current) return
      recording.current = null
      setState('idle')
      onFail()
    }
  }

  const busy = state !== 'idle'
  const button = {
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
        const current = recording.current
        if (started.current && performance.now() - start >= TAP_MS) return void pause(TAIL_MS).then(() => current?.finish())
        cancel()
        say('Restez appuyé pendant que vous parlez.')
        setTapped(true)
      }
      /* The system took the finger away, and will not say when it leaves: the take ends by itself. */
      const lost = () => {
        off()
        if (mine === run.current) say((m) => (m === HOLD ? AUTO : m))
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
      if (state === 'record') recording.current?.finish()
      else if (!ask || mic!.known()) void record()
      else ask()
    },
    onContextMenu: (e: MouseEvent) => e.preventDefault(),
  }
  /** What the button says while it is in use. */
  const label = state === 'opening' ? 'Un instant…' : held ? 'Parlez, puis relâchez' : state === 'record' ? 'J’ai fini' : null
  return { state, busy, level, held, tapped, label, button, record, cancel }
}
