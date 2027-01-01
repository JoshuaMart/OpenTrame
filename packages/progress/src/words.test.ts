import type { Course, Lesson, StepOf } from '@opentrame/schema'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { courseProgress, dueReviews, lessonActivity, missedWords, nextSession, readBackup, trainingSession, wordProgress, writeBackup, type Attempt, type CourseContent, type Profile } from './index.ts'

const words = (id: string, ...list: string[]) => ({ id, type: 'words', words: list.map((text) => ({ text, translation: `fr-${text}` })) })
const gap = (id: string) => ({ id, type: 'gap-choice' })
const content: CourseContent = {
  course: { id: 'c', themes: [{ id: 't', title: 'T' }], skills: ['a', 'b', 'd', 'g', 'h'].map((id) => ({ id, title: id, theme: 't', requires: [], lessons: [`l-${id}`], practice: [] })) } as unknown as Course,
  lessons: [
    { id: 'l-a', steps: [words('w', 'cat', 'dog', 'cow', 'pig', 'hen', 'fox'), gap('1'), gap('2')] },
    { id: 'l-b', steps: [words('w', 'red', 'blue', 'pink', 'grey')] },
    { id: 'l-d', steps: [words('w', 'one', 'two', 'six', 'ten')] },
    { id: 'l-g', steps: [gap('1'), gap('2')] },
    { id: 'l-h', steps: [gap('1'), gap('2')] },
  ] as unknown as Lesson[],
}
const list = content.lessons[0]!.steps[0] as StepOf<'words'>
const [D1, D2, D3, D4] = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']
let n = 0
const at = (day: string): string => `${day}T10:${String(Math.floor(++n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}.000+01:00`
const one = (skillId: string, stepId: string, day: string, extra: Partial<Attempt> = {}): Attempt =>
  ({ id: String(n), courseId: 'c', skillId, lessonId: `l-${skillId}`, stepId, answer: '', correct: true, assisted: false, retry: false, source: 'lesson', at: at(day), ...extra })
/** A list done to the end, as the exercise saves it: each mistake, then the last right answer. */
const run = (skillId: string, day: string, missed: string[] = [], asked?: string[], extra: Partial<Attempt> = {}): Attempt[] => {
  const all = asked ?? (content.lessons.find((l) => l.id === `l-${skillId}`)!.steps[0] as StepOf<'words'>).words.map((w) => w.text)
  const more = { ...(asked && { words: asked }), ...extra }
  return [...missed.map((w, i) => one(skillId, 'w', day, { answer: `${w} → x`, correct: false, retry: i > 0, ...more })), one(skillId, 'w', day, { answer: `${missed.at(-1) ?? all.at(-1)} → ok`, retry: missed.length > 0, ...more })]
}
const states = (all: Attempt[]) => Object.fromEntries([...wordProgress(list, all)].map(([w, p]) => [w, p.missed ? 'missed' : p.state]))
const asks = (all: Attempt[], day: string) => dueReviews(content, all, day).map((a) => `${a.skillId}:${a.steps.map((s) => s.words?.join('+') ?? s.stepId).join(' ')}`)

test('one mistake is one word, not the list, in old answers too', () => {
  const all = run('a', D1, ['cow'])
  assert.deepEqual(states(all), { cat: 'fragile', dog: 'fragile', cow: 'missed', pig: 'fragile', hen: 'fragile', fox: 'fragile' })
  assert.deepEqual(missedWords(content, all, 'a'), ['cow'])
  assert.deepEqual(states([...all, ...run('a', D2)]), { cat: 'mastered', dog: 'mastered', cow: 'fragile', pig: 'mastered', hen: 'mastered', fox: 'mastered' })
})
test('two right answers on one day are not enough', () => assert.equal(states([...run('a', D1), ...run('a', D1)]).cat, 'fragile'))
test('only what was asked moves', () => assert.deepEqual(states([...run('a', D1), ...run('a', D2, ['pig'], ['pig', 'hen'])]), { cat: 'fragile', dog: 'fragile', cow: 'fragile', pig: 'missed', hen: 'mastered', fox: 'fragile' }))
test('a run that was stopped only tells its mistakes', () => {
  const stopped = one('a', 'w', D2, { answer: 'cat → x', correct: false })
  const after = wordProgress(list, [...run('a', D1), stopped])
  assert.equal(after.get('cat')!.missed, true)
  assert.equal(after.get('dog')!.lastDay, D1)
  /* Stopped the first time: the others come back with the list. */
  const first = wordProgress(list, [stopped])
  assert.deepEqual([first.get('dog')!.state, first.get('dog')!.missed, first.get('dog')!.due], ['fragile', false, D3])
})
test('the quick test asks a few words: the others are not known', () => {
  const placed = run('a', D1, [], ['cat', 'dog', 'cow'], { source: 'placement' })
  assert.deepEqual(states([...placed, ...run('a', D2)]), { cat: 'mastered', dog: 'mastered', cow: 'mastered', pig: 'fragile', hen: 'fragile', fox: 'fragile' })
  const old = placed.map(({ words: _, ...a }) => a)
  assert.equal(states([...old, ...run('a', D2)]).cow, 'mastered')
  assert.equal(states([...old, ...run('a', D2)]).cat, 'fragile')
  assert.equal(states([one('a', 'w', D1, { answer: 'unknown', correct: false, source: 'placement' })]).cat, 'fragile')
})
test('a word that left the course is forgotten, a new one comes with the list', () => {
  const before = run('a', D1, ['bat'], ['cat', 'bat'])
  assert.deepEqual(missedWords(content, before, 'a'), [])
  assert.equal(wordProgress(list, before).get('fox')!.due, D2)
})
test('a skill is mastered when each word and its other exercises are', () => {
  const day = (d: string, missed: string[] = []) => [...run('a', d, missed), one('a', '1', d), one('a', '2', d)]
  const state = (all: Attempt[]) => courseProgress(content, all).get('a')!
  assert.equal(state([...day(D1), ...day(D2)]).state, 'mastered')
  assert.deepEqual([state([...day(D1), ...day(D2, ['cow'])]).state, state([...day(D1), ...day(D2, ['cow'])]).missed], ['fragile', true])
  assert.equal(state([...run('a', D1), ...run('a', D2), one('a', '1', D2, { correct: false })]).state, 'fragile')
})
test('a review only asks the words that are due', () => {
  const all = [...run('a', D1), one('a', '1', D1), one('a', '2', D1), ...run('a', D2, ['cow']), one('a', '1', D2), one('a', '2', D2)]
  assert.deepEqual(asks(all, D2), [])
  assert.deepEqual(asks(all, D3), ['a:cow'])
  const right = [...all, ...run('a', D3, [], ['cow'], { source: 'review' })]
  assert.deepEqual(asks(right, D3), [])
  assert.deepEqual(asks(right, D4).map((a) => a.includes('cow')), [true])
})
test('the other exercises of a list come back when they are due, without its words', () => {
  const all = [...run('a', D1), ...run('a', D2), one('a', '1', D2), one('a', '2', D2)]
  assert.deepEqual(asks(all, D3), ['a:1 2'])
})
test('a few late words join the two skills of the day, a whole rule does not', () => {
  const rules = ['g', 'h'].flatMap((s) => [one(s, '1', D1), one(s, '2', D1)])
  const late = [...run('b', D2), ...run('b', D3, ['red'])]
  assert.deepEqual(asks([...rules, ...late], D4), ['g:1 2', 'h:1 2', 'b:red'])
  assert.deepEqual(asks([...run('b', D1), ...run('d', D1), ...rules.map((a) => ({ ...a, at: a.at.replace(D1, D2) }))], D4), ['b:red+blue+pink+grey', 'd:one+two+six+ten'])
})
test('after a week of waiting, four skills come back instead of two', () => {
  const rules = ['g', 'h', 'a'].flatMap((s) => [one(s, '1', D1), one(s, '2', D1)])
  const all = [...rules, ...run('b', D2)]
  assert.deepEqual(asks(all, '2026-12-08'), ['a:1 2', 'g:1 2', 'b:red+blue+pink+grey'])
  assert.deepEqual(asks(all, '2026-12-09'), ['a:1 2', 'g:1 2', 'h:1 2', 'b:red+blue+pink+grey'])
  const five = [...all, ...run('d', D2)]
  assert.equal(asks(five, '2026-12-09').length, 5, 'words still join while there is room')
})
test('late reviews never replace the lesson', () => {
  const session = nextSession(content, [...run('a', D1), ...run('b', D1), one('g', '1', D1), one('g', '2', D1)], '2026-12-20')
  assert.deepEqual([session.at(-1)!.type, session.at(-1)!.skillId, session.length], ['lesson', 'a', 4])
})
test('the longest awaited comes first', () => assert.deepEqual(asks([...run('d', D2), ...run('b', D1)], D3).map((a) => a[0]), ['b', 'd']))
test('a training asks the least sure words of a list, and a lesson done again asks them all', () => {
  const all = [...run('a', D1), ...run('a', D2, ['fox', 'hen'])]
  assert.deepEqual(trainingSession(content, all, ['a'])[0]!.steps[0]!.words, ['hen', 'fox', 'cat', 'dog'])
  assert.equal(lessonActivity(content, [...all, one('a', '1', D1), one('a', '2', D1)], 'l-a')!.steps[0]!.words, undefined)
})
test('a backup keeps the words that were asked', () => {
  const profile: Profile = { followed: [], active: null, starts: {}, ratings: [], focus: {}, chapter: {}, sounds: true, updates: true, coachOffered: false }
  const all = run('a', D1, [], ['cat'])
  assert.deepEqual(readBackup(writeBackup(all, profile))!.attempts, all)
})
