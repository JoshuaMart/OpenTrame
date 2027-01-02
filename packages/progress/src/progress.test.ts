import type { Course, Lesson } from '@libreanglais/schema'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { courseProgress, dayNumber, localIso, nextSession, skillProgress, type Attempt, type CourseContent } from './index.ts'

let n = 0
const answer = (day: string, correct = true, more: Partial<Attempt> = {}): Attempt => ({
  id: String(n++), courseId: 'c', skillId: 'a', lessonId: 'la', stepId: 'x1', answer: '', correct,
  assisted: false, retry: false, source: 'lesson', at: `${day}T10:${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}.000+01:00`, ...more,
})
const [D1, D2, D3] = ['2026-12-01', '2026-12-02', '2026-12-03']
const state = (...a: Attempt[]) => skillProgress(a).state

test('no answer: unseen', () => assert.equal(state(), 'unseen'))
test('three right answers on the same day stay fragile', () => assert.equal(state(answer(D1), answer(D1), answer(D1)), 'fragile'))
test('three right answers on two days: mastered', () => assert.equal(state(answer(D1), answer(D1), answer(D2)), 'mastered'))
test('two sessions of three right answers: mastered', () => assert.equal(state(...[D1, D1, D1, D2, D2, D2].map((d) => answer(d))), 'mastered'))
test('a wrong answer breaks the streak', () => assert.equal(state(answer(D1), answer(D1), answer(D2, false), answer(D3)), 'fragile'))
test('a mastered skill becomes fragile again', () => assert.equal(state(answer(D1), answer(D1), answer(D2), answer(D3, false)), 'fragile'))
test('help and new tries do not count', () => {
  assert.equal(state(answer(D1), answer(D1), answer(D2, true, { assisted: true })), 'fragile')
  assert.equal(state(answer(D1), answer(D1), answer(D2, true, { retry: true })), 'fragile')
})
test('missed: only after a wrong answer that counts', () => {
  const missed = (...all: Attempt[]) => skillProgress(all).missed
  assert.equal(missed(answer(D1, true, { assisted: true })), false)
  assert.equal(missed(answer(D1, false)), true)
  assert.equal(missed(answer(D1, false), answer(D1, true, { retry: true })), true)
  assert.equal(missed(answer(D1, false), answer(D2)), false)
})
test('placement, then one success the next day: mastered', () => {
  const placed = [answer(D1, true, { source: 'placement' }), answer(D1, true, { source: 'placement' })]
  assert.equal(state(...placed, answer(D1)), 'fragile')
  assert.equal(state(...placed, answer(D2)), 'mastered')
})
test('answers are sorted by time, not by order of arrival', () => assert.equal(state(answer(D3, false), answer(D1), answer(D1), answer(D2)), 'fragile'))

test('a fragile skill comes back tomorrow, a mastered one later', () => {
  assert.equal(skillProgress([answer(D1)]).due, D2)
  const { due } = skillProgress([answer(D1), answer(D1), answer(D2)])
  assert.ok(dayNumber(due!) > dayNumber(D3), due!)
  const longer = skillProgress([answer(D1), answer(D1), answer(D2), answer(due!)])
  assert.ok(dayNumber(longer.due!) - dayNumber(due!) > dayNumber(due!) - dayNumber(D2), 'the interval grows')
})
test('the day is the one of the learner', () => {
  const tz = process.env.TZ
  process.env.TZ = 'Europe/Paris'
  assert.equal(localIso(new Date('2026-12-01T23:30:00Z')), '2026-12-02T00:30:00.000+01:00')
  process.env.TZ = 'America/St_Johns'
  assert.equal(localIso(new Date('2026-12-01T23:30:00Z')), '2026-12-01T20:00:00.000-03:30')
  if (tz === undefined) delete process.env.TZ
  else process.env.TZ = tz
})

const exercise = (id: string) => ({ id, type: 'gap-choice' }) as Lesson['steps'][number]
const text = (id: string) => ({ id, type: 'explanation' }) as Lesson['steps'][number]
const lesson = (id: string, steps: Lesson['steps']) => ({ id, steps }) as Lesson
const content: CourseContent = {
  course: { id: 'c', skills: [{ id: 'a', lessons: ['la'] }, { id: 'b', lessons: ['lb'] }, { id: 'c', lessons: ['lc'] }] } as Course,
  lessons: [
    lesson('la', [text('t'), exercise('x1'), exercise('x2'), text('t2'), exercise('x3')]),
    lesson('lb', [text('t'), exercise('y1'), exercise('y2')]),
    lesson('lc', [exercise('z1')]),
  ],
}
const nextActivity = (c: CourseContent, attempts: Attempt[], today: string, start?: string) => nextSession(c, attempts, today, { start })[0]
const next = (attempts: Attempt[], today: string, start?: string) => {
  const a = nextActivity(content, attempts, today, start)!
  return [a.type, a.reason.kind, a.skillId, a.steps.map((s) => s.stepId).join(' ')]
}
const all = (day: string, correct = true) => ['x1', 'x2', 'x3'].map((stepId) => answer(day, correct, { stepId }))

test('a new course starts with its first lesson', () => assert.deepEqual(next([], D1), ['lesson', 'start', 'a', 't x1 x2 t2 x3']))
test('or with the skill chosen by the learner', () => assert.deepEqual(next([], D1, 'b'), ['lesson', 'start', 'b', 't y1 y2']))
test('skipped skills come at the end', () => {
  const b = ['y1', 'y2', 'y1'].map((stepId) => answer(D1, true, { skillId: 'b', lessonId: 'lb', stepId }))
  assert.equal(next(b, D1, 'b')[2], 'c')
  assert.equal(next([...b, ...['z1', 'z1', 'z1'].map((stepId) => answer(D1, true, { skillId: 'c', lessonId: 'lc', stepId }))], D1, 'b')[2], 'a')
})
test('an interrupted lesson goes on where it stopped', () => {
  assert.deepEqual(next([answer(D1)], D1), ['lesson', 'unfinished', 'a', 'x2 t2 x3'])
  assert.deepEqual(next([answer(D1), answer(D1, true, { stepId: 'x2' })], D1), ['lesson', 'unfinished', 'a', 't2 x3'])
})
test('a lesson done without mistake leads to the next skill, not to the same one again', () => assert.deepEqual(next(all(D1), D1).slice(0, 3), ['lesson', 'next', 'b']))
test('a lesson with a mistake is not asked again at once: it comes back tomorrow', () => assert.deepEqual(next([...all(D1).slice(0, 2), answer(D1, false, { stepId: 'x3' })], D1).slice(0, 3), ['lesson', 'next', 'b']))
test('a due review comes first, oldest exercises first', () => assert.deepEqual(next(all(D1), D2), ['review', 'due', 'a', 'x1 x2']))
test('a due review only asks what was already seen', () => assert.equal(next([answer(D1)], D2)[3], 'x1'))
test('nothing due: practice stays possible', () => {
  const one = { ...content, course: { ...content.course, skills: [content.course.skills[0]!] } }
  const a = nextActivity(one, [...all(D1), ...all(D2)], D2)!
  assert.equal(a.reason.kind, 'practice')
})
test('lessons follow the order of the course, not the one of the files', () => {
  const two = { course: { id: 'c', skills: [{ id: 'a', lessons: ['z', 'la'] }] } as Course, lessons: [content.lessons[0]!, lesson('z', [exercise('first')])] }
  assert.equal(nextActivity(two, [], D1)!.steps[0]!.stepId, 'first')
})
test('answers to another course do not count, even one that was removed', () => {
  const own = [...all(D1), answer(D2)]
  const others = [answer(D3, false, { courseId: 'other' }), answer(D3, false, { courseId: 'other', source: 'problem' })]
  assert.deepEqual([...courseProgress(content, [...own, ...others])], [...courseProgress(content, own)])
  assert.deepEqual(next([...own, ...others], D3), next(own, D3))
})
