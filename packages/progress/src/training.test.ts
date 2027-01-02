import type { Course, Lesson } from '@libreanglais/schema'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { activityFor, checkpointOf, courseProgress, dueReviews, finishedDialogues, trainable, trainingByType, trainingSession, type Attempt, type CourseContent } from './index.ts'

const content: CourseContent = {
  course: { id: 'c', themes: [{ id: 't', title: 'T' }], skills: ['a', 'b', 'w', 'new'].map((id) => ({ id, title: id, theme: 't', requires: [], lessons: [`l-${id}`], practice: id === 'a' ? ['p-a'] : [] })) } as unknown as Course,
  lessons: [
    { id: 'l-a', steps: [{ id: '1', type: 'gap-choice' }, { id: '2', type: 'gap-choice' }] },
    { id: 'p-a', steps: [{ id: '1', type: 'gap-choice' }, { id: '2', type: 'gap-choice' }] },
    { id: 'l-b', steps: [{ id: '1', type: 'gap-choice' }, { id: '2', type: 'speaking' }, { id: '3', type: 'speaking' }] },
    { id: 'l-w', steps: ['1', '2', '3', '4'].map((id) => ({ id, type: 'words', words: [{ text: 'cat' }, { text: 'dog' }] })) },
    { id: 'l-new', steps: [{ id: '1', type: 'gap-choice' }] },
  ] as unknown as Lesson[],
}
let n = 0
const did = (skillId: string, steps: string, day: string, extra: Partial<Attempt> = {}): Attempt[] =>
  steps.split(' ').map((stepId) => ({ id: String(++n), courseId: 'c', skillId, lessonId: `l-${skillId}`, stepId, answer: '', correct: true, assisted: false, retry: false, source: 'lesson', at: `${day}T10:00:${String(n % 60).padStart(2, '0')}.000+01:00`, ...extra }))
const [D1, D2] = ['2026-12-01', '2026-12-02']
const steps = (attempts: Attempt[], ids: string[]) => trainingSession(content, attempts, ids).flatMap((p) => p.steps.map((s) => `${s.lessonId}/${s.stepId}`))

test('a training only asks what was taught, new sentences included, and mixes the skills', () => {
  const all = [...did('a', '1 2', D1), ...did('b', '1', D1)]
  assert.deepEqual(trainable(content, all), ['a', 'b'])
  assert.deepEqual(steps(all, ['a', 'b', 'new']), ['p-a/1', 'l-b/1', 'p-a/2', 'l-a/1', 'l-a/2'])
  assert.deepEqual(steps(did('a', '1', D1), ['a']), ['l-a/1'])
  assert.deepEqual(steps([], ['a', 'new']), [])
})
test('the last mistake comes first', () => {
  const all = [...did('a', '1 2', D1), ...did('b', '1', D2, { correct: false })]
  assert.equal(steps(all, ['a', 'b'])[0], 'l-b/1')
})
test('a list of words is long: three are enough', () => assert.equal(steps(did('w', '1 2 3 4', D1), ['w']).length, 3))
test('failed at the assessment and never taught: there is a lesson, not a training', () =>
  assert.deepEqual(trainable(content, did('a', '1', D1, { source: 'placement', correct: false })), []))
test('by type: only what was done, the oldest first', () => {
  const all = [...did('b', '3', D1), ...did('b', '2', D2)]
  assert.deepEqual(trainingByType(content, all, 'speaking', 5).map((p) => p.steps[0]!.stepId), ['3', '2'])
  assert.equal(trainingByType(content, all, 'speaking', 1).length, 1)
  assert.deepEqual(trainingByType(content, all, 'listening', 5), [])
})
test('a sentence added to a lesson already done waits in the training, and never sends the lesson back', () => {
  const before = did('b', '1', D1)
  assert.deepEqual(trainingByType(content, [...before, ...did('b', '3', D2, { source: 'review', assisted: true })], 'speaking', 5).map((p) => p.steps[0]!.stepId), ['2', '3'])
  assert.deepEqual(trainingByType(content, [], 'speaking', 5), [])
  assert.equal(activityFor(content, before, 'b', { kind: 'next' })!.type, 'review')
  const all = [...did('a', '1 2', D1), ...before, ...did('w', '1 2 3 4', D1), ...did('new', '1', D1)]
  const said = did('b', '2 3', D2, { source: 'review', assisted: true })
  for (const { id } of content.course.skills) assert.deepEqual(checkpointOf(content, [...all, ...said], id)?.state, checkpointOf(content, all, id)?.state)
})
test('saying a sentence again never puts a review off, nor replaces one', () => {
  const learnt = [...did('a', '1 2', D1), ...did('b', '1 2 3', D1), ...did('w', '1 2 3 4', D1), ...did('new', '1', D1)]
  const spoken = did('b', '2 3', D2, { source: 'review', assisted: true })
  assert.equal(courseProgress(content, [...learnt, ...spoken]).get('b')!.due, D2)
  assert.deepEqual(dueReviews(content, [...learnt, ...spoken], D2), dueReviews(content, learnt, D2))
  const id = checkpointOf(content, learnt, 'b') ?? checkpointOf(content, learnt, 'a')
  if (id) assert.deepEqual(checkpointOf(content, [...learnt, ...spoken], id.chapter)!.skills.toSorted(), id.skills.toSorted())
})
test('a dialogue can be said again once it was played to the end in a lesson', () => {
  const scenes: CourseContent = {
    course: { id: 'c', themes: [{ id: 't', title: 'T' }], skills: ['a', 'b'].map((id) => ({ id, title: id, theme: 't', requires: [], lessons: [`l-${id}`], practice: [] })) } as unknown as Course,
    lessons: [
      { id: 'l-a', steps: [{ id: '1', type: 'gap-choice' }, { id: '2', type: 'dialogue' }] },
      { id: 'l-b', steps: [{ id: '1', type: 'dialogue' }, { id: '2', type: 'dialogue' }] },
    ] as unknown as Lesson[],
  }
  const found = (all: Attempt[]) => finishedDialogues(scenes, all).map((d) => `${d.chapter.id}:${d.lessonId}/${d.stepId}`)
  assert.deepEqual(found([...did('b', '2', D1), ...did('a', '1 2', D2)]), ['a:l-a/2', 'b:l-b/2'])
  assert.deepEqual(found(did('a', '2', D1, { correct: false })), [])
  assert.deepEqual(found([...did('a', '2', D1, { correct: false }), ...did('a', '2', D1, { retry: true })]), ['a:l-a/2'])
  assert.deepEqual(found(did('a', '2', D1, { source: 'placement' })), [])
})
