import assert from 'node:assert/strict'
import { test } from 'node:test'
import { progressTrace, tenseTrace } from './trace.ts'

test('the progress line has one dash per fragile skill and one ring per unseen skill', () => {
  const t = progressTrace([1, 2, 3], 3, ['fragile', 'fragile', 'unseen'], 390, 200)
  assert.equal(t.fragile.length, 2)
  assert.equal(t.unseenDots.length, 1)
  assert.equal(t.here[0], 195)
  assert.ok(![t.past, t.unseen, ...t.fragile].join().includes('NaN'))
})

test('each tense touches what the sentence talks about', () => {
  const verb = { left: 60, right: 160, y: 50 }
  const touched = (tense: 'present' | 'perfect' | 'past') => {
    const t = tenseTrace(tense, verb, 390, 200)
    return [t.touchesStart, t.touchesEnd, t.stop !== null]
  }
  assert.deepEqual(touched('present'), [false, true, false])
  assert.deepEqual(touched('perfect'), [true, true, false])
  assert.deepEqual(touched('past'), [true, false, true])
  assert.equal(tenseTrace(null, verb, 390, 200).line, null)
})
