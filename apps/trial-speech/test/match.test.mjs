import assert from 'node:assert/strict'
import { test } from 'node:test'
import { compare, judge, words } from '../app/src/main/assets/match.js'
const same = (a, b) => compare(a, b).same
test('ways of writing are not mistakes', () => {
  assert.ok(same('I’d like a tea, please.', 'I would like a tea please'))
  assert.ok(same('The train leaves at half past nine.', 'the train leaves at 9:30'))
  assert.ok(same('It’s ten to eight.', "it's 7:50")); assert.ok(same('It’s quarter to one.', 'it is 12:45'))
  assert.ok(same('We have three children.', 'We have 3 children')); assert.ok(same('It’s on the second floor.', 'its on the 2nd floor') === false)
  assert.ok(same('That’s seven pounds, please.', "That's £7 please")); assert.ok(same('I can’t come.', 'I cannot come'))
  assert.deepEqual(words('Twenty-one'), ['twenty', 'one']); assert.deepEqual(words('21'), ['twenty', 'one'])
})
test('words that sound the same are the same', () => { assert.ok(same('I’d like a tea.', 'I’d like a tee')); assert.ok(same('two teas', 'too teas')) })
test('real mistakes are found, at the right word', () => {
  const missed = (a, b) => compare(a, b).said.filter((w) => !w.heard).map((w) => w.word)
  assert.deepEqual(missed('I live here with my sister.', 'I leave here with my sister'), ['live']); assert.deepEqual(compare('I live here', 'I leave here').extra, ['leave'])
  assert.deepEqual(missed('I’d like a tea, please.', 'I like a tea please'), ['would']); assert.deepEqual(missed('She works here', ''), ['she', 'works', 'here'])
  assert.deepEqual(compare('I live here', 'yes I live here').extra, ['yes'])
})
test('a sentence said badly on purpose is well judged when the mistake is heard', () => {
  const item = { good: 'I live here.', wrong: 'I leave here.' }
  assert.equal(judge(item, ['I leave here']), true); assert.equal(judge(item, ['I live here']), false); assert.equal(judge(item, ['']), false)
  assert.equal(judge({ good: 'I live here.' }, ['I live here']), true); assert.equal(judge({ good: 'I live here.' }, ['I leave here']), false)
})
test('one right proposal is enough', () => {
  const item = { good: 'We have three children.' }
  assert.equal(judge(item, ['We have free children', 'We have three children']), true); assert.equal(judge(item, ['We have free children']), false)
  assert.equal(judge({ ...item, wrong: 'We have tree children.' }, ['We have tree children', 'We have three children']), false); assert.equal(judge(item, []), false)
})
