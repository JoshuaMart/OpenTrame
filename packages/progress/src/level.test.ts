import type { Course } from '@libreanglais/schema'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { estimateLevel, lastTest, type Attempt, type CourseContent } from './index.ts'

const content = { lessons: [], course: { id: 'c', skills: [['a', 'A1'], ['b', 'A2'], ['c', 'A2'], ['d', 'B1'], ['e', undefined]].map(([id, level]) => ({ id, level })) } as unknown as Course } as CourseContent
const answers = (text: string) => text.split(' ').filter(Boolean).map((a) => ({ skillId: a[0]!, correct: a[1] === '+' }))
const read = (text: string) => {
  const { levels, estimate } = estimateLevel(content, answers(text))
  return [estimate, levels.map((l) => l.verdict).join(' ')]
}

test('the level is the highest one held', () => {
  assert.deepEqual(read('b+ b+ c+ c-'), ['A2', 'unknown held unknown'])
  assert.deepEqual(read('a+ a+ b- c-'), ['A1', 'held work unknown'])
  assert.deepEqual(read('a+ a+ b+ b+ d+ d+'), ['B1', 'held held held'])
})
test('a level failed below stops the estimate, and one question says nothing', () => {
  assert.deepEqual(read('a- a- b+ b+'), [null, 'work held unknown'])
  assert.deepEqual(read('b+ b+ d+'), ['A2', 'unknown held unknown'])
  assert.deepEqual(read(''), [null, 'unknown unknown unknown'])
})
test('a course without levels has no estimate', () => {
  const plain = { ...content, course: { ...content.course, skills: [content.course.skills[4]!] } }
  assert.deepEqual(estimateLevel(plain, answers('e+ e+')), { levels: [], estimate: null })
})

test('the last test is found again among the answers', () => {
  const at = (day: string, ...skills: string[]) => skills.map((s, i) => ({ courseId: 'c', skillId: s, lessonId: s, stepId: 'x', source: 'placement', at: `${day}T10:0${i}:00+01:00` }) as Attempt)
  const ids = (all: Attempt[]) => lastTest(all, 'c').map((a) => a.skillId).join('')
  assert.equal(ids([...at('2026-12-01', 'a', 'b', 'c', 'd'), ...at('2026-12-02', 'b', 'c', 'd')]), 'bcd')
  assert.equal(ids(at('2026-12-01', 'a', 'b', 'c', 'a', 'd', 'e')), 'bcade')
  assert.equal(ids(at('2026-12-01', 'a', 'b')), '')
  assert.equal(lastTest(at('2026-12-01', 'a', 'b', 'c'), 'other').length, 0)
})
