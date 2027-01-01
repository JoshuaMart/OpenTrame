import { checkCourse } from '@opentrame/schema'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { correctionOf } from './correction.ts'

const root = join(import.meta.dirname, '../../../content/courses')
const steps = readdirSync(root).flatMap((id) => {
  const files = (readdirSync(join(root, id), { recursive: true }) as string[]).filter((f) => f.endsWith('.yaml')).map((path) => ({ path, source: readFileSync(join(root, id, path), 'utf8') }))
  const { lessons, assessments } = checkCourse(id, files)
  return [...lessons.flatMap((l) => l.lesson.steps), ...assessments.flatMap((a) => a.questions.map((q) => q.step))]
})

test('every wrong answer of the courses has a correction', () => {
  let n = 0
  for (const step of steps) {
    const wrong =
      step.type === 'gap-choice' || step.type === 'listening' || step.type === 'sounds' ? step.options.filter((o) => !o.correct).map((o) => o.text)
      : step.type === 'reading' ? step.questions.flatMap((q) => q.options.filter((o) => !o.correct).map((o) => o.text))
      : step.type === 'dialogue' ? step.lines.flatMap((l) => (l.kind === 'reply' ? l.options.filter((o) => !o.correct).map((o) => o.text) : []))
      : step.type === 'words' ? step.words.flatMap((w, i) => { const other = step.words[(i + 1) % step.words.length]!; return [`${w.text} → ${other.text}`, `${w.text} → ${other.translation}`] })
      : step.type === 'chess-line' ? step.moves[0]!.mistakes.flatMap((m) => m.moves)
      : []
    for (const answer of wrong) {
      const c = correctionOf(step, answer)
      assert.ok(c?.given && c.expected && c.why && c.question, `${step.id}: ${answer}`)
      assert.notEqual(c.given, c.expected)
      n++
    }
  }
  assert.ok(n > 300)
})
test('the correction of a listening exercise gives back the sentence and its meaning', () => {
  const step = steps.find((s) => s.id === 'york-platform')!
  const c = correctionOf(step, 'Quai 5')!
  assert.equal(c.expected, 'Quai 2')
  assert.equal(c.foreign, false)
  assert.match(c.why, /platform two.*quai deux/)
  assert.equal(correctionOf(steps.find((s) => s.id === 'lost-traveller')!, 'Yes, I am.')!.foreign, true)
})
test('« Je ne sais pas » shows the answer, and an answer that no longer exists shows nothing', () => {
  const gap = steps.find((s) => s.type === 'gap-choice')!
  assert.equal(correctionOf(gap, 'unknown')!.given, null)
  assert.equal(correctionOf(gap, 'an old option'), null)
  assert.equal(correctionOf(steps.find((s) => s.type === 'chess-line')!, 'a1a1'), null)
})
