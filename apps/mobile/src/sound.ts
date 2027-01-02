import type { Result } from '@libreanglais/ui'

/** Pitch in Hz, start in seconds. Going up: right. Going down, softer: wrong, never a buzzer. Under 300 Hz, a phone is almost silent. */
const NOTES: Record<Result, { notes: readonly (readonly [number, number])[]; volume: number }> = {
  right: { notes: [[659.26, 0], [987.77, 0.09]], volume: 0.22 },
  wrong: { notes: [[440, 0], [349.23, 0.12]], volume: 0.16 },
}
const NOTE_S = 0.32
export const SOUND_S = 0.5

/** Made here: no file, no licence, no network. */
export function compose(context: BaseAudioContext, result: Result, start: number) {
  const { notes, volume } = NOTES[result]
  for (const [pitch, delay] of notes) {
    const at = start + delay
    const wave = context.createOscillator()
    const level = context.createGain()
    wave.type = 'triangle'
    wave.frequency.value = pitch
    /* From and to silence: a cut wave clicks. */
    level.gain.setValueAtTime(0, at)
    level.gain.linearRampToValueAtTime(volume, at + 0.01)
    level.gain.exponentialRampToValueAtTime(0.0005, at + NOTE_S)
    level.gain.linearRampToValueAtTime(0, at + NOTE_S + 0.02)
    wave.connect(level).connect(context.destination)
    wave.start(at)
    wave.stop(at + NOTE_S + 0.03)
  }
}

/** A new context each time: Android breaks an open one when the microphone starts. A failure is only a missing sound. */
export function playResult(result: Result) {
  try {
    const context = new AudioContext()
    compose(context, result, context.currentTime + 0.02)
    setTimeout(() => void context.close().catch(console.error), SOUND_S * 1000 + 500)
  } catch (e) {
    console.error(e)
  }
}
