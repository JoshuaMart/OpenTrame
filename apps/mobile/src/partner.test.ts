import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CONVERSATIONS } from './conversations.ts'
import { correctionsFor, correctionsFrom, replyFor, replyFrom, type Line } from './partner.ts'

const scene = CONVERSATIONS['english-fr']!['first-cafe']!
const answer = (value: object, status = 'completed') => ({ status, output: [{ type: 'reasoning' }, { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(value) }] }] })
const reply = (extra: object = {}) => answer({ heard: 'I want a tea', reply: 'Of course. Anything else?', translation: 'Bien sûr. Autre chose ?', idea: 'What’s that?', done: ['order'], ...extra })
const lines: Line[] = [
  { who: 'them', text: 'What would you like today?', translation: 'Que désirez-vous ?' },
  { who: 'me', text: 'How much it is?' },
  { who: 'me', text: 'I would like a tea, please.' },
]
const textOf = (request: ReturnType<typeof replyFor>) => (request.input[0]!.content.find((c) => 'text' in c) as { text: string }).text

test('an aim reached stays reached, in the order of the scene', () => {
  assert.deepEqual(replyFrom(reply({ done: ['price'] }), scene, ['order']).done, ['order', 'price'])
  assert.deepEqual(replyFrom(reply({ done: [] }), scene, ['ask']).done, ['ask'])
  assert.deepEqual(replyFrom(reply({ done: ['order', 'fly'] }), scene, []).done, ['order'])
})
test('a silence says nothing and reaches nothing', () => {
  const { heard, done } = replyFrom(reply({ heard: ' … ' }), scene, [])
  assert.equal(heard, '')
  assert.deepEqual(done, [])
})
test('a cut or empty answer is a failure, never a line of the conversation', () => {
  assert.throws(() => replyFrom(answer({}, 'incomplete'), scene, []))
  assert.throws(() => replyFrom(reply({ reply: ' ' }), scene, []))
})
test('the question holds the conversation, what is left to do, and the voice', () => {
  const request = replyFor({ scene, level: 'A1', words: ['a biscuit'] }, lines, ['order'], false, 'AAAA')
  const asked = textOf(request)
  assert.match(asked, /Learner: How much it is\?/)
  assert.match(asked, /- order: .*\(already done\)/)
  assert.doesNotMatch(asked, /- price: .*\(already done\)/)
  assert.match(asked, /a biscuit/)
  assert.doesNotMatch(asked, /say goodbye/)
  assert.ok(request.input[0]!.content.some((c) => c.type === 'input_audio'))
  assert.match(textOf(replyFor({ scene, level: 'A1', words: [] }, lines, [], true, 'AAAA')), /say goodbye/)
  assert.equal(request.store, false)
})
test('corrections: a text only, and nothing to hear', () =>
  assert.deepEqual(correctionsFor(lines, 'A1', []).input[0]!.content.map((c) => c.type), ['input_text']))
test('a correction is kept only for a sentence really said, really changed, and when the AI is sure', () => {
  const one = { said: 'how much it is', better: 'How much is it?', skill: 'this-that', sure: true }
  const from = (...corrections: object[]) => correctionsFrom(answer({ corrections }), lines, ['this-that'])
  assert.deepEqual(from(one), [{ said: 'How much it is?', better: 'How much is it?', skillId: 'this-that' }])
  assert.deepEqual(from(one, one).length, 1)
  assert.equal(from({ ...one, skill: 'none' })[0]!.skillId, null)
  assert.deepEqual(from({ ...one, sure: false }), [])
  assert.deepEqual(from({ ...one, better: 'How much it is!' }), [])
  assert.deepEqual(from({ ...one, said: 'I am agree' }), [])
  assert.deepEqual(from({ ...one, said: 'What would you like today?' }), [])
})
