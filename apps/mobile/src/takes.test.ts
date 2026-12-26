import assert from 'node:assert/strict'
import { test } from 'node:test'
import { barsOf, isOver, levelsOf, sentenceIn, wavOf } from './takes.ts'

const RATE = 16_000
const wave = (...parts: [loud: number, ms: number][]) => Float32Array.from(parts.flatMap(([a, ms]) => Array.from({ length: ms * 16 }, (_, i) => a * Math.sin(i / 5))))
const over = (...parts: [number, number][]) => isOver(levelsOf(wave(...parts), RATE))

test('a short pause does not end the sentence, a silence does', () => {
  assert.equal(over([0.001, 500], [0.1, 1000], [0.001, 800], [0.1, 500], [0.001, 500]), false)
  assert.equal(over([0.001, 500], [0.1, 1000], [0.001, 1600]), true)
})
test('someone who speaks at once is heard', () => assert.equal(over([0.1, 1000], [0.001, 1600]), true))
test('a steady noise is not speech, and speech over noise is', () => {
  assert.equal(over([0.03, 4000]), false)
  assert.equal(over([0.03, 5000]), true)
  assert.equal(over([0.02, 500], [0.15, 1000], [0.02, 1600]), true)
})
test('nobody spoke: nothing to hear', () => {
  assert.equal(sentenceIn(wave([0.001, 3000]), RATE), null)
  assert.equal(sentenceIn(new Float32Array(RATE), RATE), null)
  assert.equal(sentenceIn(new Float32Array(0), RATE), null)
})
test('keeps the sentence, and raises a low voice without distortion', () => {
  const kept = sentenceIn(wave([0.001, 1000], [0.03, 1000], [0.001, 2000]), RATE)!
  assert.ok(kept.length >= RATE && kept.length <= RATE * 1.5)
  const peak = Math.max(...kept)
  assert.ok(peak > 0.12 && peak <= 0.95, String(peak))
  assert.equal(barsOf(kept, 40).length, 40)
})
test('a file that players can read', () => {
  const file = new DataView(wavOf(Float32Array.from([0, 1, -1, 2]), RATE))
  assert.equal(file.byteLength, 52)
  assert.equal(file.getUint32(24, true), RATE)
  assert.deepEqual([44, 46, 48, 50].map((at) => file.getInt16(at, true)), [0, 32767, -32767, 32767])
})
