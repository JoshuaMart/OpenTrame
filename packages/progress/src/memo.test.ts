import type { Course, Lesson } from '@libreanglais/schema'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  chaptersOf, checkpointOf, courseProgress, dayFromNumber, dueReviews, isPassed, missedWords, nextSession, taught, trainable, trainingSession,
  type Attempt, type CourseContent,
} from './index.ts'

const IDS = ['a', 'b', 'd', 'e', 'f', 'g']
const gap = (id: string) => ({ id, type: 'gap-choice' })
const content: CourseContent = {
  course: { id: 'c', themes: [{ id: 't', title: 'T' }], skills: IDS.map((id, i) => ({ id, title: id, theme: 't', requires: i ? [IDS[i - 1]] : [], lessons: [`l-${id}`], practice: i % 2 ? [`p-${id}`] : [] })) } as unknown as Course,
  lessons: IDS.flatMap((id, i) => [
    { id: `l-${id}`, steps: [...(i % 3 ? [] : [{ id: 'w', type: 'words', words: ['cat', 'dog', 'cow', 'pig'].map((text) => ({ text, translation: text })) }]), gap('1'), gap('2'), { id: 's', type: 'speaking' }, ...(i === 2 || i === 5 ? [{ id: 'k', type: 'dialogue' }] : [])] },
    ...(i % 2 ? [{ id: `p-${id}`, steps: [gap('1'), gap('2')] }] : []),
  ]) as unknown as Lesson[],
}

/** Everything that is kept between two calls. */
const read = (c: CourseContent, attempts: readonly Attempt[], today: string) => ({
  next: nextSession(c, attempts, today),
  chosen: nextSession(c, attempts, today, { chapter: 'f' }),
  due: dueReviews(c, attempts, today),
  progress: [...courseProgress(c, attempts)],
  checkpoints: chaptersOf(c).map((x) => checkpointOf(c, attempts, x.id)),
  missed: IDS.map((id) => missedWords(c, attempts, id)),
  passed: IDS.map((id) => isPassed(c, attempts, id)),
  taught: [...taught(c, attempts)],
  training: trainingSession(c, attempts, trainable(c, attempts)),
})
/** The same, with nothing known before. */
const afresh = (attempts: readonly Attempt[], today: string) => read({ ...content }, [...attempts], today)

/** Forty days of sessions, one answer in five wrong. */
function history(): { attempts: Attempt[]; days: { today: string; size: number }[] } {
  const attempts: Attempt[] = []
  const days: { today: string; size: number }[] = []
  for (let d = 0; d < 40; d++) {
    const today = dayFromNumber(20_000 + d)
    days.push({ today, size: attempts.length })
    for (const part of nextSession({ ...content }, [...attempts], today))
      for (const { lessonId, stepId, words } of part.steps) {
        const n = attempts.length
        const correct = (n * 7 + d) % 5 > 0
        const at = `${today}T10:${String(Math.floor(n / 60) % 60).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}.000+01:00`
        attempts.push({ id: String(n), courseId: 'c', skillId: part.skillId, lessonId, stepId, answer: stepId === 'w' ? 'cat → x' : '', correct, assisted: stepId === 's', retry: false, source: d === 1 ? 'placement' : part.type, at, ...(words && { words }) })
      }
  }
  return { attempts, days }
}
const { attempts, days } = history()

test('what is kept gives the same results as a new calculation, answer after answer', () => {
  assert.ok(attempts.length > 100, String(attempts.length))
  for (const { today, size } of days) {
    const list = attempts.slice(0, size)
    assert.deepEqual(read(content, list, today), afresh(list, today))
    assert.deepEqual(read(content, list, today), afresh(list, today), 'the second time too')
  }
})
test('a list that grows in place is read again', () => {
  const list: Attempt[] = []
  for (const { today, size } of days) {
    list.push(...attempts.slice(list.length, size))
    assert.deepEqual(read(content, list, today), afresh(list, today))
  }
})
test('an older list, or one with a corrected answer, does not get the state of the last one', () => {
  const { today } = days.at(-1)!
  read(content, attempts, today)
  const half = attempts.slice(0, attempts.length / 2)
  assert.deepEqual(read(content, half, today), afresh(half, today))
  const changed = attempts.map((a, i) => (i === 3 ? { ...a, correct: !a.correct } : a))
  assert.deepEqual(read(content, changed, today), afresh(changed, today))
})
test('two courses with the same answers do not mix', () => {
  const other = { ...content, course: { ...content.course, id: 'other' } }
  assert.equal(courseProgress(content, attempts).get('a')!.state === 'unseen', false)
  assert.equal(courseProgress(other, attempts).get('a')!.state, 'unseen')
})
