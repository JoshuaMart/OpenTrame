import type { Course, Lesson } from '@libreanglais/schema'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { estimateLevel, lastTest, mostQuestions, nextLevelQuestion, startAfter, type Attempt, type CourseContent, type PlacementAnswer } from './index.ts'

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

/** Ten skills in each level: five rules, then five lists of words. */
const LEVELS = ['A1', 'A2', 'B1'] as const
const ids = (level: string) => Array.from({ length: 10 }, (_, i) => `${level}-${i < 5 ? 'rule' : 'words'}-${i}`)
const course: CourseContent = {
  course: { id: 'c', themes: [], skills: LEVELS.flatMap((level) => ids(level).map((id) => ({ id, level, requires: [], lessons: [id] }))) } as unknown as Course,
  lessons: LEVELS.flatMap((level) => ids(level).map((id) => ({ id, steps: [{ id: 'talk', type: 'dialogue' }, { id: 'x0', type: id.includes('words') ? 'words' : 'gap-choice' }, { id: 'x1', type: 'gap-choice' }] }) as Lesson)),
}
/** Takes the quick test. `right` says if the learner finds the answer. */
function quick(right: (level: string, nth: number) => boolean, content = course) {
  const answers: PlacementAnswer[] = []
  for (let q = nextLevelQuestion(content, answers); q; q = nextLevelQuestion(content, answers)) {
    const level = q.skillId.slice(0, 2)
    answers.push({ ...q, correct: right(level, answers.filter((a) => a.skillId.startsWith(level)).length) })
  }
  const { estimate } = estimateLevel(content, answers)
  return { answers, estimate, start: startAfter(content, estimate) }
}

test('the quick test starts with the easiest level, and the path starts above what is held', () => {
  const upTo = (known: string[]) => {
    const { answers, estimate, start } = quick((level) => known.includes(level))
    return [answers[0]!.skillId.slice(0, 2), answers.length, estimate, start]
  }
  assert.deepEqual(upTo([]), ['A1', 2, null, 'A1-rule-0'])
  assert.deepEqual(upTo(['A1']), ['A1', 5, 'A1', 'A2-rule-0'])
  assert.deepEqual(upTo(['A1', 'A2']), ['A1', 8, 'A2', 'B1-rule-0'])
  assert.deepEqual(upTo(['A1', 'A2', 'B1']), ['A1', 9, 'B1', 'B1-rule-0'], 'everything right never leads back to the first episode')
})
test('one mistake in a level is forgiven, two are not', () => {
  const one = quick((_, nth) => nth !== 0)
  assert.deepEqual([one.estimate, one.answers.length, mostQuestions(course)], ['B1', 12, 12])
  assert.deepEqual([quick((level, nth) => level === 'A1' || nth > 1).estimate, quick((_, nth) => nth % 2 === 0).estimate], ['A1', null])
})
test('the quick test mixes rules and words, one question for each skill, and no dialogue', () => {
  const { answers } = quick((_, nth) => nth !== 0)
  assert.deepEqual(answers.slice(0, 4).map((a) => a.skillId.split('-')[1]), ['rule', 'words', 'rule', 'words'])
  assert.equal(new Set(answers.map((a) => a.skillId)).size, answers.length)
  assert.ok(answers.every((a) => a.stepId === 'x0'))
})
test('the quick test works without lists of words, without levels, and without exercises', () => {
  const only = (keep: (id: string) => boolean, change = {}): CourseContent => ({ ...course, course: { ...course.course, skills: course.course.skills.filter((s) => keep(s.id)).map((s) => ({ ...s, ...change })) } })
  assert.equal(mostQuestions(only((id) => id.includes('rule'))), 12)
  const plain = quick(() => true, only((id) => id.startsWith('A1'), { level: undefined }))
  assert.deepEqual([plain.answers.length, plain.estimate, plain.start], [3, null, 'A1-rule-0'])
  assert.equal(nextLevelQuestion({ ...course, lessons: [] }, []), null)
})

const saved = (answers: PlacementAnswer[], day: string, hour = '10') => answers.map((a, i) => ({ ...a, courseId: 'c', source: 'placement', at: `${day}T${hour}:${String(i).padStart(2, '0')}:00+01:00` }) as Attempt)
test('the last test is found again among the answers', () => {
  const [first, second] = [quick((level) => level === 'A1').answers, quick(() => true).answers]
  const found = (all: Attempt[]) => lastTest(course, all).length
  assert.equal(found([...saved(first, '2026-12-01'), ...saved(second, '2026-12-01', '11')]), 9)
  assert.equal(found([...saved(second, '2026-12-01'), ...saved(first, '2026-12-01', '11')]), 5)
  assert.equal(found(saved(quick(() => false).answers, '2026-12-01')), 2, 'a short test is a whole test')
  assert.equal(found(saved(second.slice(0, 1), '2026-12-01')), 0, 'stopped at once')
  assert.equal(lastTest({ ...course, course: { ...course.course, id: 'other' } }, saved(second, '2026-12-01')).length, 0)
})
test('« je connais déjà » after a test does not change its result', () => {
  const test = quick((level) => level === 'A1').answers
  const known = ['x0', 'x1'].map((stepId) => ({ skillId: 'A1-rule-4', lessonId: 'A1-rule-4', stepId, correct: true }))
  assert.deepEqual(lastTest(course, [...saved(test, '2026-12-01'), ...saved(known, '2026-12-01', '11')]), saved(test, '2026-12-01'))
  assert.deepEqual(lastTest(course, saved(known, '2026-12-01')), [])
})
test('a test taken before the 0.4.0 stays readable', () => {
  const old = (day: string, ...skills: string[]) => saved(skills.map((s) => ({ skillId: s, lessonId: s, stepId: 'x1', correct: true })), day)
  const found = (all: Attempt[]) => lastTest(course, all).map((a) => a.skillId).join('')
  assert.equal(found([...old('2026-12-01', 'a', 'b', 'c', 'd'), ...old('2026-12-02', 'b', 'c', 'd')]), 'bcd')
  assert.equal(found(old('2026-12-01', 'a', 'b', 'c', 'a', 'd', 'e')), 'bcade')
  assert.equal(found(old('2026-12-01', 'a', 'b')), '')
})
