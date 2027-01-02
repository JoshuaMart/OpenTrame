import type { Course, Lesson } from '@libreanglais/schema'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chaptersOf, chapterSteps, lessonActivity, nextSession, type Attempt, type CourseContent } from './index.ts'

/* Rules r1 to r4, then two aims with a dialogue. s1 needs r2, which needs r1. s2 needs r2 and r3. Nothing needs r4. */
const kinds = { r1: 'gap-choice', r2: 'gap-choice', r3: 'gap-choice', r4: 'gap-choice', s1: 'dialogue', s2: 'dialogue' }
const requires: Record<string, string[]> = { r2: ['r1'], s1: ['r2', 'planned'], s2: ['r2', 'r3'] }
const content: CourseContent = {
  course: {
    id: 'c',
    themes: [{ id: 'rules', title: 'Règles' }, { id: 'life', title: 'Vie courante' }],
    skills: Object.keys(kinds).map((id) => ({ id, title: id.toUpperCase(), theme: id.startsWith('r') ? 'rules' : 'life', requires: requires[id] ?? [], lessons: [`l-${id}`] })),
  } as unknown as Course,
  lessons: Object.entries(kinds).map(([id, type]) => ({ id: `l-${id}`, steps: [{ id: 't', type: 'explanation' }, { id: 'x1', type }, { id: 'x2', type }] }) as Lesson),
}
let n = 0
const did = (skillId: string, day: string, { correct = true, source = 'lesson' as Attempt['source'] } = {}): Attempt[] =>
  ['x1', 'x2'].map((stepId) => ({ id: String(n++), courseId: 'c', skillId, lessonId: `l-${skillId}`, stepId, answer: '', correct, assisted: false, retry: false, source, at: `${day}T10:00:${String(n % 60).padStart(2, '0')}.000+01:00` }))
const reviewed = (skills: string[], day: string) => skills.flatMap((id) => did(id, day, { source: 'review' }))
const [D1, D2] = ['2026-12-01', '2026-12-02']
const ids = (attempts: Attempt[], day: string, choices = {}) => nextSession(content, attempts, day, choices).map((a) => `${a.type} ${a.skillId}`)

test('a chapter holds an aim and what it needs, once, and the rest is grouped by theme', () =>
  assert.deepEqual(chaptersOf(content).map((c) => [c.title, c.skills.join(' '), c.level]), [['S1', 'r1 r2 s1', null], ['S2', 'r3 s2', null], ['R4', 'r4', null]]))
test('without a dialogue, each skill is a chapter', () => {
  const plain = { ...content, course: { ...content.course, skills: content.course.skills.slice(0, 4) } }
  assert.deepEqual(chaptersOf(plain).map((c) => c.id), ['r1', 'r2', 'r3', 'r4'])
})
test('a session is a few reviews, then one new lesson', () => {
  assert.deepEqual(ids([], D1), ['lesson r1'])
  assert.deepEqual(ids(did('r1', D1), D1), ['lesson r2'])
  assert.deepEqual(ids(did('r1', D1), D2), ['review r1', 'lesson r2'])
  const three = [...['r1', 'r2', 's1'].flatMap((id) => did(id, D1)), ...reviewed(['r1', 'r2', 's1'], D1)]
  assert.deepEqual(ids(three, D2), ['review r1', 'review r2', 'lesson r3'], 'never more than two skills to review')
})
test('the chapter chosen last comes before the themes, and the course goes on after it', () => {
  assert.deepEqual(ids([], D1, { chapter: 's2', focus: ['life'] }), ['lesson r3'])
  assert.deepEqual(ids([...did('r3', D1), ...did('s2', D1), ...reviewed(['r3', 's2'], D1)], D1, { chapter: 's2' }), ['lesson r1'])
  assert.deepEqual(ids([], D1, { chapter: 'gone' }), ['lesson r1'])
})
test('the course starts in the advised chapter, and earlier chapters come last', () => {
  assert.deepEqual(ids([], D1, { start: 'r3' }), ['lesson r3'])
  assert.deepEqual(ids([], D1, { start: 's2' }), ['lesson r3'], 'an aim is never started before what it needs')
  assert.deepEqual(ids([...did('r3', D1), ...did('s2', D1), ...reviewed(['r3', 's2'], D1), ...did('r4', D1)], D1, { start: 'r3' }), ['lesson r1'])
})
test('a lesson done moves its chapter, before it is mastered', () => {
  const [s1] = chaptersOf(content)
  const states = (a: Attempt[]) => chapterSteps(content, a, s1!).map((s) => s.state)
  assert.deepEqual(states([]), ['unseen', 'unseen', 'unseen'])
  assert.deepEqual(states(did('r1', D1).slice(0, 1)), ['unseen', 'unseen', 'unseen'])
  assert.deepEqual(states(did('r1', D1)), ['fragile', 'unseen', 'unseen'])
  assert.deepEqual(states([...did('r1', D1), ...did('r1', D2)]), ['mastered', 'unseen', 'unseen'])
  assert.deepEqual(states(did('r1', D1, { source: 'placement' })), ['fragile', 'unseen', 'unseen'], 'passed at the assessment')
  assert.deepEqual(states(did('r1', D1, { source: 'placement', correct: false })), ['unseen', 'unseen', 'unseen'])
})
test('a skill passed at the assessment is reviewed, and its lesson stays optional', () => {
  const passed = did('r1', D1, { source: 'placement' })
  assert.deepEqual(ids(passed, D2), ['review r1', 'lesson r2'])
  assert.deepEqual(ids([...passed, ...did('r1', D2, { source: 'review' })], D2), ['lesson r2'])
})
test('a lesson chosen by the learner can be done again', () => {
  assert.deepEqual(lessonActivity(content, [], 'l-r3')!.steps.map((s) => s.stepId), ['t', 'x1', 'x2'])
  const again = lessonActivity(content, did('r3', D1), 'l-r3')!
  assert.deepEqual([again.type, again.steps.map((s) => s.stepId).join(' ')], ['review', 'x1 x2'])
  assert.equal(lessonActivity(content, [], 'gone'), null)
})
