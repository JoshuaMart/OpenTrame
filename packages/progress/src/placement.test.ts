import type { Course, Lesson } from '@libreanglais/schema'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canAssess, courseProgress, MAX_QUESTIONS, mergeBackup, nextQuestion, nextSession, placementResult, readBackup, writeBackup, type Attempt, type CourseContent, type PlacementAnswer } from './index.ts'
import { review } from './course.ts'

const make = (ids: string[], exercises = 3): CourseContent => ({
  course: { id: 'c', skills: ids.map((id) => ({ id, requires: [] as string[], lessons: [`l-${id}`] })) } as Course,
  lessons: ids.map((id) => ({ id: `l-${id}`, steps: [{ id: 'text', type: 'explanation' }, ...Array.from({ length: exercises }, (_, i) => ({ id: `x${i}`, type: 'gap-choice' }))] }) as Lesson),
})
/** Answers every question as a learner who knows `known`. */
function run(content: CourseContent, known: string[], only?: string) {
  const answers: PlacementAnswer[] = []
  for (let q = nextQuestion(content, answers, only); q; q = nextQuestion(content, answers, only)) {
    answers.push({ ...q, correct: known.includes(q.skillId) })
    assert.ok(answers.length <= MAX_QUESTIONS)
  }
  return { answers, result: placementResult(content, answers) }
}
const toAttempts = (answers: PlacementAnswer[], day = '2026-12-01'): Attempt[] =>
  answers.map((a, i) => ({ ...a, id: `${day}-${i}`, courseId: 'c', answer: '', assisted: false, retry: false, source: 'placement', at: `${day}T10:00:${String(i).padStart(2, '0')}.000+01:00` }))
const nextActivity = (content: CourseContent, attempts: Attempt[], day: string, start?: string, focus?: string[]) => nextSession(content, attempts, day, { start, focus })[0]
const small = make(['a', 'b', 'c'])

test('a small course is tested entirely, whatever the answers', () => {
  for (const known of [[], ['a'], ['b'], ['a', 'c'], ['a', 'b', 'c']]) {
    const { result, answers } = run(small, known)
    assert.deepEqual(result.skills.map((s) => s.verdict === 'passed'), ['a', 'b', 'c'].map((id) => known.includes(id)))
    assert.equal(new Set(answers.map((a) => a.skillId + a.stepId)).size, answers.length, 'no question twice')
  }
})
test('the start is the first skill that is not passed', () => {
  assert.equal(run(small, ['a', 'c']).result.start, 'b')
  assert.equal(run(small, ['a', 'b', 'c']).result.start, null)
})
test('in a long course, a failed skill is advised before one that was not tested', () => {
  const { result } = run(make([...'abcdefghi']), [...'abcdefgi'])
  assert.equal(result.skills.some((s, i) => i < 7 && s.verdict === 'untested'), true)
  assert.equal(result.start, 'h')
})
test('it goes further after a success, and back after a mistake', () => {
  const big = make([...'abcdefghi'])
  assert.equal(nextQuestion(big, [])!.skillId, 'e')
  const e = (correct: boolean): PlacementAnswer[] => ['x0', 'x1'].slice(0, correct ? 2 : 1).map((stepId) => ({ skillId: 'e', lessonId: 'l-e', stepId, correct }))
  assert.ok(nextQuestion(big, e(true))!.skillId > 'e')
  assert.ok(nextQuestion(big, e(false))!.skillId < 'e')
})
test('stopping after one right answer says nothing', () => {
  const [q] = [nextQuestion(small, [])!]
  assert.ok(placementResult(small, [{ ...q, correct: true }]).skills.every((s) => s.verdict === 'untested'))
})
test('« je connais déjà » asks two questions about this skill only', () => {
  const { answers } = run(small, ['c'], 'c')
  assert.deepEqual(answers.map((a) => a.skillId), ['c', 'c'])
  assert.equal(run(make(['a'], 1), ['a']).answers.length, 0)
})

test('after the assessment, a missed skill starts with its explanation', () => {
  const next = nextActivity(small, toAttempts(run(small, ['a', 'c']).answers), '2026-12-01', 'b')!
  assert.deepEqual([next.type, next.skillId, next.reason.kind, next.steps[0]!.stepId], ['lesson', 'b', 'placed', 'text'])
})
test('a passed skill is not asked again the same day, and comes back tomorrow', () => {
  const attempts = toAttempts(run(small, ['a', 'b', 'c']).answers)
  assert.equal(nextActivity(small, attempts, '2026-12-01')!.reason.kind, 'practice')
  const tomorrow = nextActivity(small, attempts, '2026-12-02')!
  assert.deepEqual([tomorrow.type, tomorrow.reason.kind], ['review', 'due'])
})
test('a theme found hard comes first, but after the reviews of the day', () => {
  const themes = { a: 'x', b: 'y', c: 'y' } as Record<string, string>
  const course: CourseContent = { ...small, course: { ...small.course, skills: small.course.skills.map((s) => ({ ...s, theme: themes[s.id]! })) } }
  const kindOf = (attempts: Attempt[], day: string, focus?: string[]) => {
    const next = nextActivity(course, attempts, day, 'a', focus)!
    return [next.skillId, next.reason.kind]
  }
  assert.deepEqual(kindOf([], '2026-12-01'), ['a', 'start'])
  assert.deepEqual(kindOf([], '2026-12-01', ['y']), ['b', 'focus'])
  const begun = toAttempts([{ skillId: 'a', lessonId: 'l-a', stepId: 'x0', correct: true }]).map((a) => ({ ...a, source: 'lesson' as const }))
  assert.deepEqual(kindOf(begun, '2026-12-01'), ['a', 'unfinished'])
  assert.deepEqual(kindOf(begun, '2026-12-01', ['y']), ['b', 'focus'])
  assert.deepEqual(kindOf(begun, '2026-12-02', ['y']), ['a', 'due'])
  const hardDone = ['b', 'c'].flatMap((id) => ['x0', 'x1', 'x2'].map((stepId): Attempt => ({ ...begun[0]!, id: id + stepId, skillId: id, lessonId: `l-${id}`, stepId })))
  assert.deepEqual(kindOf([...begun, ...hardDone], '2026-12-01', ['y']), ['a', 'unfinished'])
  assert.deepEqual(kindOf([], '2026-12-01', ['gone']), ['a', 'start'])
})
test('a skill needed by a chosen theme comes just before it', () => {
  const extra = { a: ['x', []], b: ['x', ['a']], c: ['y', ['b']] } as Record<string, [string, string[]]>
  const course: CourseContent = { ...small, course: { ...small.course, skills: small.course.skills.map((s) => ({ ...s, theme: extra[s.id]![0], requires: extra[s.id]![1] })) } }
  const first = nextActivity(course, [], '2026-12-01', undefined, ['y'])!
  assert.deepEqual([first.skillId, first.reason], ['b', { kind: 'prepares', skillId: 'c' }], 'b, but not a, which b needs')
  const [one] = toAttempts([{ skillId: 'b', lessonId: 'l-b', stepId: 'x0', correct: true }])
  const done = ['x0', 'x1', 'x2'].map((stepId): Attempt => ({ ...one!, id: stepId, stepId, source: 'lesson' }))
  const then = nextActivity(course, done, '2026-12-01', undefined, ['y'])!
  assert.deepEqual([then.skillId, then.reason.kind], ['c', 'focus'])
})
test('the next day too, a missed skill starts with its lesson', () => {
  const next = nextActivity(small, toAttempts(run(small, []).answers), '2026-12-02')!
  assert.deepEqual([next.type, next.steps[0]!.stepId], ['lesson', 'text'])
})
test('the second lesson of a skill is not called unfinished', () => {
  const two = make(['a'])
  two.course.skills[0]!.lessons.push('more')
  two.lessons.push({ id: 'more', steps: [{ id: 'y', type: 'gap-choice' }] } as Lesson)
  const done = ['x0', 'x1', 'x2'].map((stepId, i): Attempt => ({ ...toAttempts([{ skillId: 'a', lessonId: 'l-a', stepId, correct: true }])[0]!, id: String(i), source: 'lesson' }))
  assert.equal(nextActivity(two, done, '2026-12-01')!.reason.kind, 'nextLesson')
  assert.equal(nextActivity(two, done.slice(1), '2026-12-01')!.reason.kind, 'unfinished')
})

test('nothing to hear is asked: an assessment has no voice', () => {
  const heard = (types: string[]): CourseContent => ({ ...small, lessons: small.lessons.map((l) => ({ ...l, steps: types.map((type, i) => ({ id: `x${i}`, type })) }) as Lesson) })
  const mixed = heard(['listening', 'gap-choice', 'listening', 'gap-choice', 'gap-choice'])
  for (const only of [undefined, 'a']) {
    const { answers } = run(mixed, ['a', 'b', 'c'], only)
    assert.ok(answers.length)
    assert.deepEqual(answers.map((a) => a.stepId).filter((id) => id === 'x0' || id === 'x2'), [])
    /* Same questions, in the same order, as without anything to hear. */
    const plain = { ...mixed, lessons: mixed.lessons.map((l) => ({ ...l, steps: l.steps.filter((s) => s.type !== 'listening') })) }
    assert.deepEqual(answers, run(plain, ['a', 'b', 'c'], only).answers)
  }
  assert.equal(canAssess(heard(['listening', 'listening', 'gap-choice']), 'a'), false)
  assert.equal(canAssess(heard(['sounds', 'sounds', 'gap-choice']), 'a'), false)
  assert.equal(nextQuestion(heard(['listening', 'listening']), []), null)
})
test('a sentence read instead of heard finishes the lesson, and is neither a success nor a mistake', () => {
  const heard: CourseContent = { ...small, lessons: small.lessons.map((l) => ({ ...l, steps: [{ id: 'x0', type: 'listening' }, { id: 'x1', type: 'gap-choice' }] }) as Lesson) }
  const answer = (stepId: string, day: string, over: Partial<Attempt> = {}): Attempt => ({ ...toAttempts([{ skillId: 'a', lessonId: 'l-a', stepId, correct: true }], day)[0]!, id: `${day}${stepId}${over.assisted ?? ''}`, source: 'lesson', ...over })
  const right = [answer('x0', '2026-12-01'), answer('x1', '2026-12-01'), answer('x1', '2026-12-02', { source: 'review' })]
  const read = answer('x0', '2026-12-02', { source: 'review', assisted: true, correct: false })
  assert.equal(courseProgress(heard, right).get('a')!.state, 'mastered')
  assert.deepEqual(courseProgress(heard, [...right, read]).get('a'), courseProgress(heard, right).get('a'))
  const first = [answer('x0', '2026-12-01', { assisted: true }), answer('x1', '2026-12-01')]
  assert.equal(courseProgress(heard, first).get('a')!.streak, 1)
  assert.equal(nextActivity(heard, first, '2026-12-01')!.skillId, 'b')
})

const profile = { followed: ['c'], active: 'c', starts: { c: 'a' }, focus: {}, chapter: {}, sounds: true, updates: true, coachOffered: false }
test('a backup can be read again, and imported twice without effect', () => {
  const attempts = toAttempts(run(small, ['a']).answers)
  const file = readBackup(writeBackup(attempts, profile))!
  assert.deepEqual(file.attempts.map((a) => a.id), attempts.map((a) => a.id))
  assert.equal(mergeBackup({ attempts: [], profile: { followed: [], active: null, starts: {}, focus: {}, chapter: {}, sounds: true, updates: true, coachOffered: false } }, file).added.length, attempts.length)
  assert.equal(mergeBackup({ attempts, profile }, file).added.length, 0)
})
test('importing keeps what is on the device', () => {
  const merged = mergeBackup({ attempts: [], profile: { followed: ['d'], active: 'd', starts: { c: 'b' }, focus: {}, chapter: {}, sounds: true, updates: true, coachOffered: false } }, { attempts: [], profile })
  assert.deepEqual(merged.profile, { followed: ['d', 'c'], active: 'd', starts: { c: 'b' }, focus: {}, chapter: {}, sounds: true, updates: true, coachOffered: false })
})
test('any other file is refused', () => {
  for (const text of ['', 'bonjour', '{}', '[]', '{"format":"opentrame-progress","version":4,"attempts":[],"profile":{"followed":[],"active":null,"starts":{}}}', writeBackup([{ at: 'hier' } as Attempt], profile)])
    assert.equal(readBackup(text), null)
})

test('sentences to repeat are never a review nor a question: nothing in them counts', () => {
  const skill = small.course.skills[0]!.id
  const said: CourseContent = { ...small, lessons: small.lessons.map((l) => ({ ...l, steps: [{ id: 'x0', type: 'speaking' }, { id: 'x1', type: 'gap-choice' }, { id: 'x2', type: 'gap-choice' }] }) as unknown as Lesson) }
  const only: CourseContent = { ...small, lessons: small.lessons.map((l) => ({ ...l, steps: [{ id: 'x0', type: 'speaking' }] }) as unknown as Lesson) }
  assert.deepEqual(review(said, [], skill).map((s) => s.stepId).filter((id) => id === 'x0'), [])
  assert.deepEqual(review(only, [], skill), [])
  assert.equal(nextQuestion(only, []), null)
})

test('a backup made before the sounds and the updates is read, and never turns them back on', () => {
  const { sounds: _, coachOffered: __, updates: ___, ...old } = profile
  const file = readBackup(JSON.stringify({ format: 'opentrame-progress', version: 2, attempts: [], profile: old }))!
  assert.equal(file.profile.sounds, true)
  assert.equal(file.profile.updates, true)
  const { sounds, updates } = mergeBackup({ attempts: [], profile: { ...profile, sounds: false, updates: false } }, file).profile
  assert.deepEqual([sounds, updates], [false, false])
})
test('the key is not in a backup: a new phone offers the correction again', () => {
  const file = readBackup(writeBackup([], { ...profile, coachOffered: true }))!
  assert.equal(mergeBackup({ attempts: [], profile }, file).profile.coachOffered, false)
})
test('a backup from the time of the chess course is still read, and its answers are kept', () => {
  const old = {
    format: 'opentrame-progress',
    version: 3,
    attempts: [
      { ...toAttempts([{ skillId: 'a', lessonId: 'l-a', stepId: 'x0', correct: true }])[0]!, id: 'english' },
      { id: 'chess', courseId: 'chess-fr', skillId: 'forks', lessonId: 'problem', stepId: '00sHx', answer: 'e3e8', correct: true, assisted: false, retry: false, source: 'problem', difficulty: 412, at: '2026-12-30T10:00:00.000+01:00' },
    ],
    profile: { ...profile, followed: ['chess-fr', 'c'], active: 'chess-fr', ratings: [{ id: 'r', courseId: 'chess-fr', value: 842, site: 'lichess', speed: 'rapid', at: '2026-12-30T10:00:00.000+01:00' }] },
  }
  const file = readBackup(JSON.stringify(old))!
  assert.deepEqual(file.attempts.map((a) => a.id), ['english', 'chess'])
  assert.deepEqual(file.profile.followed, ['chess-fr', 'c'])
  assert.equal(readBackup(writeBackup(file.attempts, file.profile))!.attempts.length, 2)
})
