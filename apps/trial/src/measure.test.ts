import assert from 'node:assert/strict'
import { test } from 'node:test'
import { percentile, summarize } from './measure.ts'

const repeat = (dt: number, n: number) => Array.from({ length: n }, () => dt)

test('a steady 60 Hz screen passes, even with small variations', () => {
  const s = summarize(Array.from({ length: 600 }, (_, i) => (i % 2 ? 16.2 : 17.2)))
  assert.equal(s.onTime, 1)
  assert.equal(s.verdict, 'pass')
})

test('a steady 120 Hz screen passes', () => {
  const s = summarize(repeat(8.33, 1200))
  assert.equal(s.onTime, 1)
  assert.equal(s.refreshHz, 120)
  assert.equal(s.verdict, 'pass')
})

test('one skipped image in ten fails', () => {
  const s = summarize(Array.from({ length: 600 }, (_, i) => (i % 10 ? 16.67 : 33.33)))
  assert.ok(Math.abs(s.onTime - 10 / 11) < 0.001)
  assert.equal(s.verdict, 'fail')
})

test('a steady 30 images per second shows half of the images', () => {
  assert.ok(Math.abs(summarize(repeat(33.33, 300)).onTime - 0.5) < 0.001)
})

test('a single long freeze fails even if the rest is smooth', () => {
  const s = summarize([...repeat(16.67, 1800), 130])
  assert.ok(s.onTime > 0.95)
  assert.equal(s.verdict, 'fail')
})

test('too little movement gives no verdict', () => {
  assert.equal(summarize(repeat(16.67, 60)).verdict, 'tooShort')
  assert.equal(summarize([]).verdict, 'tooShort')
})

test('percentile', () => {
  assert.equal(percentile([], 0.95), null)
  assert.equal(percentile(Array.from({ length: 100 }, (_, i) => i + 1), 0.95), 95)
})
