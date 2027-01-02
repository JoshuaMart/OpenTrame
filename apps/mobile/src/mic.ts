import type { Mic, Take } from '@libreanglais/ui'
import { barsOf, isOver, levelsOf, LONGEST_MS, sentenceIn, wavOf, withoutRumble } from './takes.ts'

const RATE = 48_000
/** Someone may take their time in front of the permission window. Once allowed, no answer in five seconds is a failure. */
const PATIENCE_MS = 5000
/** The microphone was allowed once. Lost, it only means one more explanation. */
const ALLOWED = 'mic'

/*
 * Asking for any of these puts Android in call mode, with the microphone of phone calls: consonants are filtered as noise,
 * fast speech is smeared, and what is played just after sounds like a call too. All three must be off to leave that mode.
 */
const RAW = { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 }
const BITS = 128_000

/* A live level meter heard nothing on six takes out of six on a Galaxy S23. So the sound is measured in the recording itself. */
const decode = async (parts: Blob[]) =>
  withoutRumble((await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await new Blob(parts).arrayBuffer())).getChannelData(0), RATE)

/** Lighter to send, and what the correction was measured with. */
const SENT_RATE = 16_000
async function lighter(sound: Float32Array<ArrayBuffer>): Promise<Blob> {
  const context = new OfflineAudioContext(1, Math.ceil((sound.length * SENT_RATE) / RATE), SENT_RATE)
  const buffer = context.createBuffer(1, sound.length, RATE)
  buffer.copyToChannel(sound, 0)
  const source = context.createBufferSource()
  source.buffer = buffer
  source.connect(context.destination)
  source.start()
  return new Blob([wavOf((await context.startRendering()).getChannelData(0), SENT_RATE)], { type: 'audio/wav' })
}

function takeOf(sound: Float32Array<ArrayBuffer>): Take {
  const url = URL.createObjectURL(new Blob([wavOf(sound, RATE)], { type: 'audio/wav' }))
  let audio: HTMLAudioElement | null = null
  let end = () => {}
  const stop = () => {
    audio?.pause()
    end()
  }
  return {
    bars: barsOf(sound, 44),
    sound: () => lighter(sound),
    play: () =>
      new Promise((done, fail) => {
        stop()
        end = done
        audio = new Audio(url)
        audio.onended = () => done()
        audio.onerror = () => fail(new Error('The take cannot be played'))
        audio.play().catch((e: unknown) => (e instanceof DOMException && e.name === 'AbortError' ? done() : fail(e as Error)))
      }),
    stop,
    forget: () => {
      stop()
      URL.revokeObjectURL(url)
    },
  }
}

const close = (stream: MediaStream) => stream.getTracks().forEach((t) => t.stop())

async function open(): Promise<MediaStream> {
  const wanted = navigator.mediaDevices.getUserMedia({ audio: RAW })
  if (!localStorage.getItem(ALLOWED)) return wanted
  let late = false
  let timer: ReturnType<typeof setTimeout> | undefined
  /* It may still open after we gave up. */
  wanted.then((stream) => late && close(stream), () => {})
  try {
    return await Promise.race([wanted, new Promise<never>((_, fail) => { timer = setTimeout(() => { late = true; fail(new Error('The microphone does not answer')) }, PATIENCE_MS) })])
  } finally {
    clearTimeout(timer)
  }
}

/** Kept in memory only, never in a file nor in the answers. */
const recorder: Mic = {
  known: () => Boolean(localStorage.getItem(ALLOWED)),
  record: ({ onStart, onLevel, held }) => {
    let finish = () => {}
    let cancelled = false
    const run = async (): Promise<Take | null> => {
      const stream = await open()
      try {
        localStorage.setItem(ALLOWED, '1')
        if (cancelled) return null
        const parts: Blob[] = []
        const machine = new MediaRecorder(stream, { audioBitsPerSecond: BITS })
        const ended = new Promise<void>((done) => { machine.onstop = () => done() })
        finish = () => { if (machine.state !== 'inactive') machine.stop() }
        const longest = setTimeout(finish, LONGEST_MS)
        /* Another app, such as a call, took the microphone. */
        for (const track of stream.getTracks()) track.onended = finish
        let busy = false
        machine.ondataavailable = ({ data }) => {
          parts.push(data)
          if (busy || machine.state === 'inactive') return
          busy = true
          decode(parts).then((sound) => {
            const levels = levelsOf(sound, RATE)
            onLevel(Math.max(0, ...levels.slice(-5)))
            if (!held() && isOver(levels)) finish()
          }, () => { /* Too early to read. The longest time still ends the take. */ }).finally(() => { busy = false })
        }
        machine.start(250)
        onStart()
        await ended
        clearTimeout(longest)
        close(stream)
        if (cancelled) return null
        const sentence = sentenceIn(await decode(parts), RATE)
        return sentence && !cancelled ? takeOf(sentence) : null
      } finally {
        close(stream)
      }
    }
    return {
      take: run(),
      finish: () => finish(),
      cancel: () => {
        cancelled = true
        finish()
      },
    }
  },
}

/** `mediaDevices` is missing on a page that is not secure. */
export const mic: Mic | null = globalThis.navigator?.mediaDevices && 'MediaRecorder' in globalThis ? recorder : null
