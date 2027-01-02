import type { Course, Lesson, Level } from '@libreanglais/schema'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chaptersOf, checkpointOf, checkpointSession, dueReviews, lessonActivity, nextSession, stagesOf, type Attempt, type CourseContent } from './index.ts'

type Row = [id: string, level: Level | undefined, kind: 'rule' | 'talk', requires?: string[]]
const course = (rows: Row[]): CourseContent => ({
  course: {
    id: 'c',
    themes: [{ id: 'rule', title: 'Règles' }, { id: 'talk', title: 'Vie courante' }],
    skills: rows.map(([id, level, kind, requires = []]) => ({ id, title: id.toUpperCase(), theme: kind, level, requires, lessons: [`l-${id}`] })),
  } as unknown as Course,
  lessons: rows.map(([id, , kind]) => ({ id: `l-${id}`, steps: ['x1', 'x2'].map((step) => ({ id: step, type: kind === 'talk' ? 'dialogue' : 'gap-choice' })) }) as Lesson),
})
let n = 0
const did = (ids: string, day: string, { correct = true, source = 'lesson' as Attempt['source'] } = {}): Attempt[] =>
  ids.split(' ').flatMap((skillId) => ['x1', 'x2'].map((stepId) => {
    n++
    const at = `${day}T10:${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}.000+01:00`
    return { id: String(n), courseId: 'c', skillId, lessonId: `l-${skillId}`, stepId, answer: '', correct, assisted: false, retry: false, source, at }
  }))
const review = (ids: string, day: string, correct = true) => did(ids, day, { source: 'review', correct })
const [D1, D2] = ['2026-12-01', '2026-12-02']

/* A1: talk t1 (r1, r2), then rule r3. A2: talk t2 (r4), then r5 and r6. */
const content = course([
  ['t2', 'A2', 'talk', ['r2', 'r4']], ['r1', 'A1', 'rule'], ['r2', 'A1', 'rule'], ['r3', 'A1', 'rule'], ['r4', 'A1', 'rule'],
  ['r5', 'A2', 'rule'], ['r6', 'A2', 'rule'], ['t1', 'A1', 'talk', ['r1', 'r2']],
])
const A1 = 'r1 r2 t1 r3'
const next = (attempts: Attempt[], day: string, choices = {}) => nextSession(content, attempts, day, choices)
const mixed = (attempts: Attempt[], id: string) => checkpointSession(content, attempts, id).map((a) => a.skillId).join(' ')

test('stages follow the levels, and an easier aim keeps the skills it needs', () =>
  assert.deepEqual(stagesOf(content).map((s) => [s.level, s.chapters.map((c) => c.skills.join(' '))]), [['A1', ['r1 r2 t1', 'r3']], ['A2', ['r4 t2', 'r5 r6']]]))
test('without levels there is one stage, in the order of the course', () => {
  const plain = course([['b', undefined, 'rule'], ['a', undefined, 'rule']])
  assert.deepEqual(stagesOf(plain).map((s) => [s.level, s.chapters.map((c) => c.id)]), [[null, ['b', 'a']]])
})
test('a chapter ends with a mixed review, before the next lesson', () => {
  assert.equal(checkpointOf(content, did('r1 r2', D1), 't1')!.state, 'later')
  const learnt = did('r1 r2 t1', D1)
  assert.deepEqual(next(learnt, D1).map((a) => [a.type, a.skillId, a.reason.kind]), ['r1', 'r2', 't1', 'r1', 'r2', 't1'].map((id) => ['review', id, 'checkpoint']))
  assert.deepEqual(next([...learnt, ...review('r1 r2 t1', D1)], D1).map((a) => a.skillId), ['r3'])
})
test('a review stopped half way asks only what is left', () => {
  const learnt = [...did('r1 r2 t1', D1), ...review('r1', D1)]
  assert.equal(mixed(learnt, 't1'), 'r2 t1 r2 t1')
})
test('a mistake in the review does not repeat it: the skill comes back the next day', () => {
  const failed = [...did('r1 r2 t1', D1), ...review('r1 r2 t1', D1, false)]
  assert.equal(checkpointOf(content, failed, 't1')!.state, 'done')
  assert.equal(dueReviews(content, failed, D2).length, 2)
})
test('a review never blocks: another chapter can be chosen, and the review stays for later', () => {
  const learnt = did('r1 r2 t1', D1)
  assert.deepEqual(next(learnt, D1, { chapter: 't2' }).map((a) => `${a.type} ${a.skillId}`), ['lesson r4'])
  const after = [...learnt, ...did('r4 t2', D1), ...review('r4 t2', D1)]
  assert.equal(next(after, D1, { chapter: 't2' })[0]!.reason.kind, 'checkpoint')
})
test('the last chapter of a stage ends with the review of the whole stage', () => {
  const learnt = [...did('r1 r2 t1', D1), ...review('r1 r2 t1', D1), ...did('r3', D1)]
  const { stage, state, skills } = checkpointOf(content, learnt, 'r3')!
  assert.deepEqual([stage, state, skills.toSorted().join(' ')], [true, 'ready', 'r1 r2 r3 t1'])
  assert.equal(mixed(learnt, 'r3').split(' ').length, 4, 'one exercise per skill')
  assert.equal(checkpointOf(content, [...learnt, ...review(A1, D1)], 'r3')!.state, 'done')
  assert.equal(checkpointOf(content, did('r3', D1), 'r3')!.state, 'later', 'the rest of the stage is still to do')
})
test('a stage review stays short', () => {
  const rows = Array.from({ length: 14 }, (_, i): Row => [`s${i}`, 'A1', 'rule'])
  const long = course([...rows, ['last', 'A1', 'talk']])
  const learnt = did([...rows.map(([id]) => id), 'last'].join(' '), D1)
  const last = chaptersOf(long).at(-1)!.id
  assert.equal(checkpointSession(long, learnt, last).length, 10)
  assert.equal(checkpointOf(long, [...learnt, ...review('s0 s1 s2 s3 s4 s5 s6 s7 s8 s9', D1)], last)!.state, 'done')
})
test('a chapter with one skill is mixed with the ones before, and nothing is mixed with itself', () => {
  const short = course([['a', undefined, 'rule'], ['b', undefined, 'rule'], ['c', undefined, 'rule']])
  const session = (attempts: Attempt[], id: string) => checkpointSession(short, attempts, id).map((s) => s.skillId).join(' ')
  assert.equal(checkpointOf(short, did('a', D1), 'a'), null)
  assert.equal(session(did('a b', D1), 'b'), 'a b a b')
  assert.equal(checkpointOf(short, did('b', D1), 'b'), null, 'the one before was never seen')
})
test('a skill passed at the assessment is not asked again in the review', () => {
  const placed = did('r1 r2 t1', D1, { source: 'placement' })
  assert.equal(checkpointOf(content, placed, 't1'), null)
  assert.equal(mixed([...did('r1', D1, { source: 'placement' }), ...did('r2 t1', D1)], 't1'), 'r2 t1 r2 t1')
})

test('practice sentences come in reviews once the rule is learnt, the new ones first, and never on the path', () => {
  const extra: CourseContent = {
    course: { ...content.course, skills: content.course.skills.map((s) => (s.id === 'r1' ? { ...s, practice: ['p-r1'] } : s)) } as Course,
    lessons: [...content.lessons, { id: 'p-r1', steps: ['y1', 'y2', 'y3'].map((id) => ({ id, type: 'gap-choice' })) } as Lesson],
  }
  const due = (attempts: Attempt[], day: string) => dueReviews(extra, attempts, day).filter((a) => a.skillId === 'r1').flatMap((a) => a.steps.map((s) => s.stepId))
  const learnt = did('r1', D1)
  assert.deepEqual(due(learnt, D2), ['y1', 'y2'])
  assert.deepEqual(due(learnt.slice(0, 1), D2), ['x1'], 'half of the lesson: only what was seen')
  assert.equal(nextSession(extra, learnt, D2).at(-1)!.skillId, 'r2', 'nothing more to do for r1')
  assert.equal(lessonActivity(extra, learnt, 'l-r1')!.type, 'review')

  /* The checkpoint was done. A new sentence, days later, does not open it again. */
  const done = [...did('r1 r2 t1', D1), ...review('r1 r2 t1', D2)]
  assert.equal(checkpointOf(extra, done, 't1')!.state, 'done')
  const later: Attempt = { ...review('r1', '2026-12-09')[0]!, lessonId: 'p-r1', stepId: 'y1' }
  assert.equal(checkpointOf(extra, [...done, later], 't1')!.state, 'done')
})
