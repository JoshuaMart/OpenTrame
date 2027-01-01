import type { Assessment, Course, Lesson } from '@opentrame/schema'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  assessmentDue, assessmentResult, assessmentRuns, canRetry, courseProgress, drawAssessment, dueReviews, finishedRun, missedWords, nextSession, openRun, questionsLeft,
  readBackup, stageAfter, taught, weakChapters, writeBackup, type Attempt, type AssessmentRun, type CourseContent, type Profile,
} from './index.ts'

const question = (part: string, n: number, type: string, skill: string) => ({ part, skill, lesson: `l-${skill}`, step: { id: `${part}-${type}-${n}`, type } })
const many = (part: string, count: number, type = 'gap-choice') => Array.from({ length: count }, (_, i) => question(part, i, type, ['a', 'b'][i % 2]!))
const bank = {
  level: 'A1', pass: 32, close: 28,
  parts: [{ id: 'g', title: 'G', ask: 14, min: 10 }, { id: 'w', title: 'W', ask: 14, min: 10 }, { id: 'u', title: 'U', ask: 12, min: 8 }],
  questions: [...many('g', 28), ...many('w', 28), ...many('u', 12, 'listening'), ...many('u', 12, 'reading')],
} as unknown as Assessment

const list = { id: 'w', type: 'words', words: ['cat', 'dog'].map((text) => ({ text, translation: `fr-${text}` })) }
const gap = (id: string) => ({ id, type: 'gap-choice' })
const content: CourseContent = {
  course: { id: 'c', themes: [{ id: 't', title: 'T' }], skills: [['a', 'A1'], ['b', 'A1'], ['x', 'A2']].map(([id, level]) => ({ id, level, title: id, theme: 't', requires: [], lessons: [`l-${id}`], practice: [] })) } as unknown as Course,
  lessons: [{ id: 'l-a', steps: [gap('1'), gap('2')] }, { id: 'l-b', steps: [list, gap('1')] }, { id: 'l-x', steps: [gap('1'), gap('2')] }] as unknown as Lesson[],
  assessments: [bank],
}
const [D1, D2, D3, D5] = ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-05']
let n = 0
const at = (day: string) => `${day}T10:${String(Math.floor(++n / 60) % 60).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}.000+01:00`
const give = (day: string, id: string, correct: boolean, extra: Partial<Attempt> = {}): Attempt => {
  const q = bank.questions.find((x) => x.step.id === id)
  return { id: `q${n}`, courseId: 'c', skillId: q?.skill ?? 'a', lessonId: q?.lesson ?? 'l-a', stepId: id, answer: 'x', correct, assisted: false, retry: false, source: 'assessment', at: at(day), ...extra }
}
/** A try with these numbers of right answers in each part. */
const attempt = (day: string, right: [number, number, number], runs: AssessmentRun[] = [], size = 40): Attempt[] => {
  const questions = drawAssessment(bank, runs, () => 0.5)
  const seen = [0, 0, 0]
  return questions.slice(0, size).map((id, i) => {
    const part = ['g', 'w', 'u'].indexOf(id[0]!)
    return give(day, id, seen[part]!++ < right[part]!, i === 0 ? { drawn: { level: 'A1', questions } } : {})
  })
}
const runsOf = (all: Attempt[]) => assessmentRuns(all, 'c', 'A1')
const verdict = (right: [number, number, number]) => assessmentResult(bank, runsOf(attempt(D1, right))[0]!).verdict

test('a try has the size of each part, as much to hear as to read, and both skills', () => {
  const drawn = drawAssessment(bank, [])
  assert.equal(new Set(drawn).size, 40)
  const count = (text: string) => drawn.filter((id) => id.startsWith(text)).length
  assert.deepEqual([count('g-'), count('w-'), count('u-listening'), count('u-reading')], [14, 14, 6, 6])
  assert.equal(drawn.filter((id) => id.startsWith('g-') && bank.questions.find((q) => q.step.id === id)!.skill === 'a').length, 7)
})
test('two tries have no question in common, and the third one takes the oldest', () => {
  const one = attempt(D1, [14, 14, 12])
  const two = attempt(D2, [14, 14, 12], runsOf(one))
  const ids = (all: Attempt[]) => all.map((a) => a.stepId)
  assert.equal(new Set([...ids(one), ...ids(two)]).size, 80)
  assert.deepEqual(new Set(drawAssessment(bank, runsOf([...one, ...two]))), new Set(ids(one)))
})
test('32 right answers and the least of each part are needed', () => {
  assert.equal(verdict([10, 12, 10]), 'ready')
  assert.equal(verdict([10, 11, 10]), 'close')
  assert.equal(verdict([14, 9, 12]), 'close')
  assert.equal(verdict([14, 14, 7]), 'close')
  assert.equal(verdict([10, 10, 8]), 'close')
  assert.equal(verdict([10, 10, 7]), 'later')
})
test('without sound, the same shares are needed on what is left', () => {
  const silent = (right: [number, number, number]) => {
    const all = attempt(D1, right).map((a) => (a.stepId.includes('listening') ? { ...a, correct: false, assisted: true, answer: 'skipped' } : a))
    return assessmentResult(bank, runsOf(all)[0]!)
  }
  const result = silent([14, 10, 12])
  assert.deepEqual([result.asked, result.skipped, result.pass, result.parts[2]!.min, result.parts[2]!.asked, result.verdict], [34, 6, 28, 4, 6, 'ready'])
})
test('a try can be stopped, and goes on until the next day only', () => {
  const half = attempt(D1, [14, 14, 12], [], 15)
  const runs = runsOf(half)
  assert.equal(questionsLeft(bank, runs[0]!).length, 25)
  assert.equal(finishedRun(bank, runs), null)
  assert.ok(openRun(bank, runs, D2))
  assert.equal(openRun(bank, runs, D3), null)
  const rest = questionsLeft(bank, runs[0]!).map((q) => give(D2, q.step.id, true))
  const whole = runsOf([...half, ...rest])
  assert.equal(whole.length, 1)
  assert.equal(openRun(bank, whole, D2), null)
  assert.deepEqual([canRetry(whole[0]!, D2), canRetry(whole[0]!, D3)], [false, true])
})
test('a question that left the bank does not block a try', () => {
  const half = attempt(D1, [14, 14, 12], [], 39)
  const last = questionsLeft(bank, runsOf(half)[0]!)[0]!
  const smaller = { ...bank, questions: bank.questions.filter((q) => q !== last) }
  assert.ok(finishedRun(smaller, runsOf(half)))
})
test('the answers never make a lesson done', () => {
  const all = attempt(D1, [14, 14, 12])
  assert.equal(taught(content, all).size, 0)
  assert.equal(nextSession(content, all, D1).at(-1)!.type, 'lesson')
})

const lesson = (day: string, skillId: string, steps: string[], source: Attempt['source'] = 'lesson') =>
  steps.map((stepId): Attempt => ({ id: `l${n}`, courseId: 'c', skillId, lessonId: `l-${skillId}`, stepId, answer: stepId === 'w' ? 'dog → ok' : '', correct: true, assisted: false, retry: false, source, at: at(day) }))
const learnt = () => [...lesson(D1, 'a', ['1', '2']), ...lesson(D1, 'b', ['w', '1'])]
const reviewed = () => [...learnt(), ...lesson(D1, 'a', ['1'], 'review'), ...lesson(D1, 'b', ['1'], 'review')]

test('a mistake brings the skill back, and a word only this word', () => {
  const known = [...learnt(), ...lesson(D2, 'a', ['1', '2'], 'review'), ...lesson(D2, 'b', ['w', '1', '1'], 'review')]
  assert.equal(courseProgress(content, known).get('b')!.state, 'mastered')
  const wrong = give(D2, 'w-gap-choice-1', false, { words: ['cat'] })
  assert.deepEqual(missedWords(content, [...known, wrong], 'b'), ['cat'])
  assert.deepEqual(dueReviews(content, [...known, wrong], D3).flatMap((a) => a.steps), [{ lessonId: 'l-b', stepId: 'w', words: ['cat'] }])
  const rule = courseProgress(content, [...known, give(D2, 'g-gap-choice-0', false)]).get('a')!
  assert.deepEqual([rule.state, rule.missed, rule.due], ['fragile', true, D3])
})
test('it comes after the lessons and the review of the level, and never again once one went on', () => {
  const due = (all: Attempt[], chapter?: string) => assessmentDue(content, all, chapter)?.level ?? null
  assert.equal(due([]), null)
  assert.equal(due(learnt()), null)
  assert.equal(due(reviewed()), 'A1')
  assert.equal(due([...reviewed(), ...attempt(D1, [14, 14, 12], [], 5)]), 'A1')
  assert.equal(due([...reviewed(), ...attempt(D1, [0, 0, 0])]), null)
  assert.equal(due(reviewed(), 'x'), null)
  assert.equal(due([...reviewed(), ...lesson(D1, 'x', ['1', '2'])]), null)
  assert.equal(stageAfter(content, 'A1')!.level, 'A2')
  assert.equal(stageAfter(content, 'A2'), null)
})
test('the last level has its assessment too, when nothing follows it', () => {
  const last = { ...content, course: { ...content.course, skills: content.course.skills.filter((s) => s.id !== 'x') } }
  const due = (all: Attempt[], chapter?: string) => assessmentDue(last, all, chapter)?.level ?? null
  assert.equal(stageAfter(last, 'A1'), null)
  assert.equal(due(learnt()), null)
  assert.equal(due(reviewed()), 'A1')
  assert.equal(due([...reviewed(), ...attempt(D1, [0, 0, 0])]), null)
})
test('answers to an assessment do not open the review of the level again', () => {
  const all = reviewed()
  const review = (more: Attempt[]) => nextSession(content, [...all, ...more], D1).at(-1)!
  assert.deepEqual(review(attempt(D1, [14, 14, 12])).skillId, review([]).skillId)
})
test('the chapters with the most mistakes come first', () => {
  const run = runsOf(attempt(D1, [0, 0, 0]))[0]!
  const only = { ...run, answers: run.answers.map((a) => ({ ...a, correct: a.skillId === 'a' })) }
  assert.deepEqual(weakChapters(content, only).map((c) => c.chapter.id), ['b'])
})
test('a backup keeps the tries', () => {
  const profile: Profile = { followed: [], active: null, starts: {}, ratings: [], focus: {}, chapter: {}, sounds: true, updates: true, coachOffered: false }
  const all = attempt(D5, [14, 14, 12])
  assert.deepEqual(readBackup(writeBackup(all, profile))!.attempts, all)
})
