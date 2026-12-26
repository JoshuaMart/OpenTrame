/** What to do with a recording. Only numbers here: the microphone is in mic.ts. */

export const TICK_MS = 50
const QUIET = 0.008
const SILENCE_MS = 1400
const NOTHING_MS = 5000
export const LONGEST_MS = 9000

const rms = (data: Float32Array) => Math.sqrt(data.reduce((sum, x) => sum + x * x, 0) / (data.length || 1))

/** Loudness every 50 ms, from 0 to 1. */
export function levelsOf(data: Float32Array, rate: number): number[] {
  const size = Math.round((rate * TICK_MS) / 1000)
  return Array.from({ length: Math.floor(data.length / size) }, (_, i) => rms(data.subarray(i * size, (i + 1) * size)))
}

/** Voice is what stands out from the quietest moment of the take. A digital silence would make any noise look like speech. */
function voiceIn(levels: readonly number[]): boolean[] {
  const floor = Math.min(...levels.filter((l) => l > 0.0002), 1)
  return levels.map((l) => l > Math.max(QUIET, floor * 3))
}

/** Is the sentence over? A silence after some speech, or nobody spoke. */
export function isOver(levels: readonly number[]): boolean {
  const voice = voiceIn(levels)
  const spoke = voice.filter(Boolean).length * TICK_MS >= 200
  return spoke ? (levels.length - 1 - voice.lastIndexOf(true)) * TICK_MS >= SILENCE_MS : levels.length * TICK_MS >= NOTHING_MS
}

/** The sentence alone with a little air around it, about as loud as the model. Null when nobody spoke. */
export function sentenceIn(data: Float32Array, rate: number): Float32Array<ArrayBuffer> | null {
  const levels = levelsOf(data, rate)
  const loud = voiceIn(levels).flatMap((v, i) => (v ? [i] : []))
  if (loud.length < 4) return null
  const size = Math.round((rate * TICK_MS) / 1000)
  const kept = data.slice(Math.max(0, (loud[0]! - 3) * size), Math.min(data.length, (loud.at(-1)! + 5) * size))
  const level = Math.sqrt(loud.reduce((sum, i) => sum + levels[i]! ** 2, 0) / loud.length)
  const peak = kept.reduce((top, x) => Math.max(top, Math.abs(x)), 0)
  /* Never distorted, and the noise around is not raised too much. */
  const gain = Math.min(0.14 / level, 0.95 / peak, 8)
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
