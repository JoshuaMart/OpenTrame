/** What to do with a recording. Only numbers here: the microphone is in mic.ts. */

export const TICK_MS = 50
/** For a microphone without automatic volume: a voice can be as low as 0.01. How it was chosen: docs/agents/choix-mobile.md. */
const QUIET = 0.003
/** Someone really spoke. A room, a breath or a finger on the phone also pass QUIET: silence was taken for a sentence. */
const SPOKEN = 0.008
const SPOKEN_TICKS = 4
/** Kept around the voice, in ticks. A final -s or -ed is much softer than the rest. */
const BEFORE = 5
const AFTER = 8
const SILENCE_MS = 1400
const NOTHING_MS = 5000
export const LONGEST_MS = 9000

const rms = (data: Float32Array) => Math.sqrt(data.reduce((sum, x) => sum + x * x, 0) / (data.length || 1))

/** Loudness every 50 ms, from 0 to 1. */
export function levelsOf(data: Float32Array, rate: number): number[] {
  const size = Math.round((rate * TICK_MS) / 1000)
  return Array.from({ length: Math.floor(data.length / size) }, (_, i) => rms(data.subarray(i * size, (i + 1) * size)))
}

/** Without what is lower than any voice: a hand on the phone, a lorry outside. Second order, 80 Hz. */
export function withoutRumble(data: Float32Array, rate: number): Float32Array<ArrayBuffer> {
  const w = (2 * Math.PI * 80) / rate
  const alpha = Math.sin(w) / Math.SQRT2
  const a0 = 1 + alpha
  const b = (1 + Math.cos(w)) / 2 / a0
  const [a1, a2] = [(-2 * Math.cos(w)) / a0, (1 - alpha) / a0]
  let [x1, x2, y1, y2] = [0, 0, 0, 0]
  return Float32Array.from(data, (x) => {
    const y = b * (x - 2 * x1 + x2) - a1 * y1 - a2 * y2
    ;[x2, x1, y2, y1] = [x1, x, y1, y]
    return y
  })
}

/** Voice is what stands out from the quietest moment of the take. A digital silence would make any noise look like speech. */
function voiceIn(levels: readonly number[]): boolean[] {
  const floor = Math.min(...levels.filter((l) => l > 0.0002), 1)
  return levels.map((l) => l > Math.max(QUIET, floor * 3))
}
const spokeIn = (levels: readonly number[]) => {
  const voice = voiceIn(levels)
  return levels.filter((l, i) => voice[i] && l > SPOKEN).length >= SPOKEN_TICKS
}

/** Is the sentence over? A silence after some speech, or nobody spoke. */
export function isOver(levels: readonly number[]): boolean {
  const voice = voiceIn(levels)
  return spokeIn(levels) ? (levels.length - 1 - voice.lastIndexOf(true)) * TICK_MS >= SILENCE_MS : levels.length * TICK_MS >= NOTHING_MS
}

/** First and last moments to keep, with a little air for the soft sounds at both ends. Null when nobody spoke. */
export function boundsOf(levels: readonly number[]): [first: number, last: number] | null {
  const voice = voiceIn(levels)
  if (!spokeIn(levels)) return null
  return [Math.max(0, voice.indexOf(true) - BEFORE), Math.min(levels.length, voice.lastIndexOf(true) + AFTER)]
}

/** The sentence alone, about as loud as the model. Null when nobody spoke. */
export function sentenceIn(data: Float32Array, rate: number): Float32Array<ArrayBuffer> | null {
  const levels = levelsOf(data, rate)
  const bounds = boundsOf(levels)
  if (!bounds) return null
  const loud = voiceIn(levels).flatMap((v, i) => (v ? [i] : []))
  const size = Math.round((rate * TICK_MS) / 1000)
  const kept = data.slice(bounds[0] * size, bounds[1] * size)
  const level = Math.sqrt(loud.reduce((sum, i) => sum + levels[i]! ** 2, 0) / loud.length)
  const peak = kept.reduce((top, x) => Math.max(top, Math.abs(x)), 0)
  /* Never distorted, and a far voice does not turn into noise. */
  const gain = Math.min(0.14 / level, 0.95 / peak, 16)
  return kept.map((x) => x * gain)
}

/** Heights of the drawing, from 0 to 1. */
export function barsOf(data: Float32Array, count: number): number[] {
  const step = data.length / count
  const all = Array.from({ length: count }, (_, i) => rms(data.subarray(Math.floor(i * step), Math.floor((i + 1) * step))))
  const top = Math.max(...all, 1e-6)
  return all.map((x) => x / top)
}

/** A sound file, mono and 16 bits. */
export function wavOf(data: Float32Array, rate: number): ArrayBuffer {
  const file = new DataView(new ArrayBuffer(44 + data.length * 2))
  const word = (at: number, text: string) => [...text].forEach((c, i) => file.setUint8(at + i, c.charCodeAt(0)))
  word(0, 'RIFF'); file.setUint32(4, 36 + data.length * 2, true); word(8, 'WAVEfmt ')
  file.setUint32(16, 16, true); file.setUint16(20, 1, true); file.setUint16(22, 1, true)
  file.setUint32(24, rate, true); file.setUint32(28, rate * 2, true); file.setUint16(32, 2, true); file.setUint16(34, 16, true)
  word(36, 'data'); file.setUint32(40, data.length * 2, true)
  data.forEach((x, i) => file.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true))
  return file.buffer
}
