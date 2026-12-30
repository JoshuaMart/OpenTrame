import type { Course, Lesson, Problem } from '@opentrame/schema'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { courseProgress, moveCourses, movedCourses, nextProblem, nextQuestion, nextSession, openProblems, placementResult, problemLevel, readBackup, returningProblems, SERIES, stagesOf, stuckSkills, writeBackup, type Attempt, type CourseContent, type PlacementAnswer, type Series } from './index.ts'

const skills = ['a', 'b', 'c']
const problems = skills.flatMap((skill) => Array.from({ length: 30 }, (_, i): Problem => ({ id: `${skill}${i}`, skill, fen: 'x', moves: ['x'], goal: 'mate', difficulty: 300 + i * 25 })))
const content: CourseContent = {
  course: { id: 'c', stages: [{ id: 's1', title: '1', text: '' }, { id: 's2', title: '2', text: '' }], skills: skills.map((id) => ({ id, stage: id === 'a' ? 's1' : 's2', requires: [], lessons: [`l-${id}`] })) } as unknown as Course,
  lessons: skills.map((id) => ({ id: `l-${id}`, steps: ['x1', 'x2'].map((step) => ({ id: step, type: 'chess-line' })) }) as Lesson),
  problems,
}
let n = 0
const at = (day: string) => `${day}T10:${String(Math.floor(++n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}.000+01:00`
const lesson = (skillId: string, day = '2026-12-01'): Attempt => ({ id: String(n), courseId: 'c', skillId, lessonId: `l-${skillId}`, stepId: 'x1', answer: '', correct: true, assisted: false, retry: false, source: 'lesson', at: at(day) })
const tried = (id: string, day: string, correct: boolean, more: Partial<Attempt> = {}): Attempt => ({ ...lesson(id[0]!, day), lessonId: 'problem', stepId: id, correct, source: 'problem', difficulty: problems.find((p) => p.id === id)!.difficulty, ...more })
const D = (d: number) => `2026-12-${String(d).padStart(2, '0')}`

/** One series by someone who solves what is not above `skill`. */
function play(attempts: Attempt[], day: string, skill: number, series: Partial<Series> = {}) {
  const done: { problem: Problem; right: boolean }[] = []
  const kinds: string[] = []
  for (let pick = nextProblem(content, attempts, day, { done, ...series }); pick; pick = nextProblem(content, attempts, day, { done, ...series })) {
    const right = pick.problem.difficulty <= skill
    done.push({ problem: pick.problem, right })
    kinds.push(pick.kind)
    attempts.push(tried(pick.problem.id, day, right))
  }
  return { done, kinds }
}

test('only skills already met have problems', () => {
  assert.equal(openProblems(content, []).length, 0)
  assert.deepEqual([...new Set(openProblems(content, [lesson('b')]).map((p) => p.skill))], ['b'])
})
test('a problem never changes the state of a skill', () => {
  const base = [lesson('a')]
  const more = [...base, ...[1, 2, 3].flatMap((d) => [tried('a1', D(d), true), tried('a2', D(d), false)])]
  assert.deepEqual(courseProgress(content, more), courseProgress(content, base))
})
test('a series has one challenge, announced, and ends with something easy', () => {
  const { kinds, done } = play([lesson('a'), lesson('b')], D(1), 9999, { rating: 900 })
  assert.deepEqual(kinds, ['easy', 'level', 'level', 'challenge', 'level', 'easy'])
  assert.equal(new Set(done.map((d) => d.problem.id)).size, SERIES)
  assert.ok(done[3]!.problem.difficulty > done[2]!.problem.difficulty && done[5]!.problem.difficulty < done[3]!.problem.difficulty)
})
test('a hole in the bank never gives a false challenge', () => {
  const hole = { ...content, problems: problems.filter((p) => p.difficulty <= 325) }
  const attempts = [lesson('a'), lesson('b'), ...Array.from({ length: 6 }, (_, i) => tried(`c${i + 10}`, D(1), true))]
  const done = [0, 1, 2].map((i) => ({ problem: problems[i]!, right: true }))
  assert.notEqual(nextProblem(hole, attempts, D(2), { done })!.kind, 'challenge')
  assert.equal(nextProblem(content, attempts, D(2), { done })!.kind, 'challenge')
})
test('skills alternate', () => {
  const { done } = play([lesson('a'), lesson('b'), lesson('c')], D(1), 9999)
  for (let i = 1; i < done.length; i++) assert.notEqual(done[i]!.problem.skill, done[i - 1]!.problem.skill)
})
test('after two mistakes in a row, the next one is much easier', () => {
  const attempts = [lesson('a'), ...Array.from({ length: 10 }, (_, i) => tried(`a${15 + i}`, D(1), true))]
  const level = problemLevel(attempts, 'c')
  const done = [25, 26].map((i) => ({ problem: problems[i]!, right: false }))
  const pick = nextProblem(content, attempts, D(2), { done })!
  assert.equal(pick.kind, 'easy')
  assert.ok(pick.problem.difficulty <= level - 300, `${pick.problem.difficulty} for a level of ${level}`)
})
test('the level goes up and down, and help counts for half', () => {
  const start = problemLevel([], 'c')
  assert.ok(problemLevel([tried('a10', D(1), true)], 'c') > start)
  assert.ok(problemLevel([tried('a1', D(1), false)], 'c') < start)
  assert.ok(problemLevel([tried('a10', D(1), true, { assisted: true })], 'c') < problemLevel([tried('a10', D(1), true)], 'c'))
  assert.equal(problemLevel([tried('a1', D(1), false), tried('a1', D(1), true, { retry: true })], 'c'), problemLevel([tried('a1', D(1), false)], 'c'))
})
test('a typed rating only gives a low start', () => assert.equal(problemLevel([], 'c', 1000), 700))
test('a failed problem comes back the next day, then once more, then never', () => {
  const back = (attempts: Attempt[], day: number) => returningProblems(content, [lesson('a'), ...attempts], D(day)).map((p) => p.id)
  const failed = [tried('a1', D(1), false)]
  assert.deepEqual([back(failed, 1), back(failed, 2)], [[], ['a1']])
  const once = [...failed, tried('a1', D(2), true)]
  assert.deepEqual([back(once, 5), back(once, 6)], [[], ['a1']])
  assert.deepEqual(back([...once, tried('a1', D(6), true)], 30), [])
  assert.deepEqual(back([...once, tried('a1', D(6), false)], 7), ['a1'])
})
test('a problem that comes back is never the first nor the last', () => {
  const { kinds } = play([lesson('a'), tried('a1', D(1), false), tried('a2', D(1), false), tried('a3', D(1), false)], D(2), 9999)
  assert.deepEqual(kinds.flatMap((k, i) => (k === 'again' ? [i] : [])), [1, 4])
})
test('three mistakes on a skill suggest its lesson', () => {
  const all = [lesson('a'), lesson('b'), tried('a1', D(1), false), tried('b1', D(1), false), tried('a2', D(1), false), tried('a3', D(1), true)]
  assert.deepEqual(stuckSkills(content, all), [])
  assert.deepEqual(stuckSkills(content, [...all, tried('a4', D(1), false)]), ['a'])
})
test('someone who passed a later stage does not start with the rules', () => {
  const answers = ['x1', 'x2'].map((stepId) => ({ skillId: 'c', lessonId: 'l-c', stepId, correct: true }))
  assert.equal(placementResult(content, answers).start, 'b')
  assert.equal(placementResult({ ...content, course: { ...content.course, stages: undefined } as Course }, answers).start, 'a')
})
test('lessons added before the first one done come last', () => {
  assert.equal(nextSession(content, [], D(1))[0]!.skillId, 'a')
  assert.equal(nextSession(content, [{ ...lesson('c'), stepId: 'x1' }, { ...lesson('c'), stepId: 'x2' }], '2026-12-01')[0]!.skillId, 'b')
})
test('the stages of the course give the path', () => assert.deepEqual(stagesOf(content).map((s) => [s.level, s.chapters.map((c) => c.id)]), [['s1', ['a']], ['s2', ['b', 'c']]]))
test('a backup keeps the problems, and the first version can still be read', () => {
  const profile = { followed: ['c'], active: 'c', starts: {}, ratings: [], focus: {}, chapter: {}, sounds: true, updates: true, coachOffered: false }
  const all = [lesson('a'), tried('a1', D(1), false)]
  const text = writeBackup(all, profile)
  assert.deepEqual(readBackup(text)!.attempts, all)
  assert.equal(readBackup(JSON.stringify({ ...JSON.parse(text), version: 1, attempts: [all[0]] }))!.attempts.length, 1)
})

test('the quick test leaves out the stages beyond the goal, but « Je connais déjà » does not', () => {
  const two = (id: string) => ({ id: `l-${id}`, title: id, steps: ['1', '2'].map((n) => ({ id: n, type: 'gap-choice' })) })
  const beyond = { ...content, lessons: ['a', 'b', 'c'].map(two), course: { ...content.course, stages: [{ id: 's1' }, { id: 's2', beyond: true }] } } as unknown as CourseContent
  const asked = (only?: string) => {
    const answers: PlacementAnswer[] = []
    for (let q = nextQuestion(beyond, answers, only); q; q = nextQuestion(beyond, answers, only)) answers.push({ ...q, correct: true })
    return { skills: [...new Set(answers.map((a) => a.skillId))], start: placementResult(beyond, answers).start }
  }
  assert.deepEqual(asked(), { skills: ['a'], start: 'b' })
  assert.deepEqual(asked('b').skills, ['b'])
})

test('the progress of a course that became a part of another one is kept', () => {
  const moved = movedCourses([{ id: 'c', formerly: ['old'] }, { id: 'other', formerly: [] }])
  const answer = (id: string, courseId: string) => ({ id, courseId, skillId: 's', lessonId: 'l', stepId: '1', answer: 'x', correct: true, assisted: false, retry: false, source: 'lesson', at: '2026-12-30T10:00:00+01:00' }) as Attempt
  const saved = {
    attempts: [answer('1', 'old'), answer('2', 'c'), answer('3', 'other')],
    profile: { followed: ['old', 'other', 'c'], active: 'old', starts: { c: 'kept', old: 'lost' }, chapter: { old: 'chosen' }, focus: { old: ['x'], c: ['y', 'x'] }, ratings: [], sounds: true, updates: true, coachOffered: false },
  }
  const now = moveCourses(saved, moved)
  assert.deepEqual(now.attempts.map((a) => [a.id, a.courseId]), [['1', 'c'], ['2', 'c'], ['3', 'other']])
  assert.deepEqual(now.profile, { ...saved.profile, followed: ['c', 'other'], active: 'c', starts: { c: 'kept' }, chapter: { c: 'chosen' }, focus: { c: ['x', 'y'] } })
  assert.deepEqual(moveCourses(now, moved), now, 'nothing changes the second time')
  /* A file saved by the old version. */
  const { attempts, profile } = moveCourses(readBackup(writeBackup(saved.attempts, saved.profile))!, moved)
  assert.deepEqual({ attempts, profile }, now)
})
