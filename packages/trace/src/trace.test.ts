import assert from 'node:assert/strict'
import { test } from 'node:test'
import { moveTrace, progressTrace, tenseTrace } from './index.ts'

const square = (name: string) => 'abcdefgh'.indexOf(name.charAt(0)) + (8 - Number(name.charAt(1))) * 8

test('a straight move stops before the target', () => {
  const t = moveTrace(square('e3'), square('e8'), () => false)
  assert.equal(t.line, 'M4.5 5.5L4.5 1.16')
  assert.match(t.head, /4\.5 0\.94.*Z$/)
})

test('a line next to its target is short, but never goes back', () => {
  const t = moveTrace(square('e3'), square('e4'), () => true)
  assert.equal(t.line, 'M4.5 5.1L4.5 5.09')
})

test('a move that is only possible does not cover its piece', () => {
  const t = moveTrace(square('d8'), square('g8'), (s) => s === square('d8'))
  assert.equal(t.line, 'M3.9 0.5L5.84 0.5')
})

test('a knight goes round the side with fewer pieces', () => {
  const [from, to] = [square('g1'), square('f3')]
  const free = moveTrace(from, to, () => false)
  const blocked = moveTrace(from, to, (s) => s === square('f1') || s === square('f2'))
  assert.match(free.line, /Q5\.5 7\.5/)
  assert.match(blocked.line, /Q6\.5 5\.5/)
})

test('the progress line has one dash per fragile skill and one ring per unseen skill', () => {
  const t = progressTrace([{ time: 0, value: 0 }, { time: 0.5, value: 1 }, { time: 1, value: 2 }], ['fragile', 'fragile', 'unseen'], 5, 390, 200)
  assert.equal(t.fragile.length, 2)
  assert.equal(t.unseenDots.length, 1)
  assert.equal(t.here[0], 195)
  assert.ok(![t.past, t.unseen, ...t.fragile].join().includes('NaN'))
})

test('a loss goes down and has no dot', () => {
  const t = progressTrace([{ time: 0, value: 0 }, { time: 0.4, value: 2 }, { time: 0.8, value: 1 }, { time: 1, value: 1 }], ['fragile'], 3, 390, 200)
  assert.equal(t.masteredDots.length, 1)
  assert.ok(!t.past.includes('NaN'))
})

test('a new course, one skill or everything mastered do not break the line', () => {
  for (const t of [
    progressTrace([], ['unseen'], 1, 390, 200),
    progressTrace([{ time: 1, value: 0 }], ['fragile', 'unseen'], 2, 390, 200),
    progressTrace([{ time: 0, value: 0 }, { time: 1, value: 2 }], [], 2, 390, 200),
  ])
    assert.ok(!JSON.stringify(t).match(/NaN|null|Infinity/), JSON.stringify(t))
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
