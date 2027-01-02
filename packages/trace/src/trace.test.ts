import assert from 'node:assert/strict'
import { test } from 'node:test'
import { tenseTrace } from './index.ts'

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
