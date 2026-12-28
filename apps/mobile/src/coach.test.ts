import assert from 'node:assert/strict'
import { test } from 'node:test'
import { adviceFor, checkKey, heardFor, problemFor, misheardIn, requestFor, verdictFrom } from './coach.ts'

const advice = (word: string, expected_sound: string, heard_sound: string) => adviceFor({ word, expected_sound, heard_sound })
const answer = (...errors: [word: string, expected: string, heard: string, sure?: boolean][]) => ({
  status: 'completed',
  output: [
    { type: 'reasoning' },
    { type: 'message', content: [{ type: 'output_text', text: JSON.stringify({ errors: errors.map(([word, expected_sound, heard_sound, sure = true]) => ({ word, expected_sound, heard_sound, sure })) }) }] },
  ],
})

/* Written as the model wrote them on 26 December 2026: one sound, a whole word, or a word such as "omitted". */
test('each usual mistake has its own advice, however the model writes it', () => {
  for (const [heard, letter] of [['s', 's'], ['/t/', 't'], ['f', 'f']]) assert.match(advice('three', 'θ', heard!), new RegExp(`«.${letter}.» au lieu de «.th.»`))
  assert.match(advice('They', 'ð', 'd'), /vibrer/)
  assert.doesNotMatch(advice('think', 'θ', 's'), /vibrer/)
  for (const [w, e, h] of [['hungry', '/hʌŋɡri/', '/æŋɡri/'], ['heat', 'h', 'dropped'], ['heat', 'hiːt', 'iːt'], ['house', '/haʊs/', '/uːz/']]) assert.match(advice(w!, e!, h!), /«.h.» ne s’entend pas/)
  for (const [e, h] of [['/ks/', '/k/'], ['s', 'omitted'], ['wɜːrks', 'wɜːrk']]) assert.match(advice('works', e!, h!), /«.s.» de la fin/)
  for (const [w, e, h] of [['worked', '/wɜːkt/', '/wɜːk/'], ['wanted', '/wɒntɪd/', '/wɒnt/']]) assert.match(advice(w!, e!, h!), /-ed/)
  assert.match(advice('live', '/ɪ/', '/iː/'), /trop long/)
  assert.match(advice('leave', 'liːv', 'lɪv'), /trop court/)
  assert.match(advice('eat', 'iːt', 'hiːt'), /en trop/)
})
test('a mistake without a rule never gets an invented advice', () => {
  for (const [w, e, h] of [['office', '/s/', '/z/'], ['next', 'nekst', 'neks'], ['bus', '', '']]) assert.equal(advice(w!, e!, h!), 'Réécoutez-le.')
})
const listened = (heard: string) => ({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify({ heard }) }] }] })
const states = (v: ReturnType<typeof verdictFrom>) => v.words.map((w) => `${w.text}:${w.state}`).join(' ')
test('silence, a noise or another sentence is never "well said"', () => {
  for (const heard of ['', 'Thank you.', 'Hello, how are you?']) {
    const v = verdictFrom(listened(heard), answer(), 'Is this the right key?')
    assert.equal(v.recognised, false, heard)
    assert.equal(v.said, heard)
    assert.deepEqual(v.words, [])
  }
})
/* What a French learner got on 28 December 2026: understood, and still told that the sentence was wrong. */
test('an understood word is not wrong: one advice for a sound, nothing for an accent', () => {
  const v = verdictFrom(listened('Is this the right key?'), answer(['this', 'ð', 't'], ['the', 'ð', 'z'], ['right', 'r', 'ʁ']), 'Is this the right key?')
  assert.equal(states(v), 'Is:good this:work the:work right:good key?:good')
  assert.equal(v.remarks.length, 1)
  assert.deepEqual(v.remarks[0]!.words, ['this', 'the'])
  assert.match(v.remarks[0]!.advice, /«.th.»/)
})
test('a word is to say again only when it was not understood and a sound is wrong', () => {
  const said = 'She watched a film and she liked it.'
  const v = verdictFrom(listened('She watch a film and she like it'), answer(['watched', '/wɒtʃt/', '/wɒtʃ/'], ['film', 'l', '', false]), said)
  assert.equal(states(v), 'She:good watched:again a:good film:good and:good she:good liked:unsure it.:good')
  assert.match(v.remarks[0]!.advice, /-ed/)
})
test('while a word is not understood, only that one is explained, with what was heard', () => {
  const key = (heard: string, ...e: [string, string, string][]) => verdictFrom(listened(heard), answer(['this', 'ð', 't'], ...e), 'Is this the right key?')
  const v = key('Is this the white key?', ['right', '/raɪt/', '/waɪt/'])
  assert.equal(states(v), 'Is:good this:work the:good right:again key?:good')
  assert.equal(v.remarks.length, 1)
  assert.match(v.remarks[0]!.advice, /^On comprend «.white.»\. Le «.r.» ressemble à un «.w.»/)
  assert.match(key('Is this the light key?', ['right', 'r', 'ʁ']).remarks[0]!.advice, /pas assez anglais/)
  assert.match(key('Is this the key?', ['right', 'r', '']).remarks[0]!.advice, /^On ne comprend pas ce mot/)
  assert.equal(states(key('Is this the write key?', ['right', 'r', 'w'])), 'Is:good this:work the:good right:good key?:good')
})
test('the same words written otherwise are understood', () => {
  for (const [a, b] of [['I’m seventy-five.', 'I am seventy five'], ["I don't know, we can't.", 'I do not know we cannot'], ['It’s Emma’s bag.', "It is Emma's bag."], ['They’ll come, won’t they?', 'they will come will not they']]) assert.ok(misheardIn(a!, b!).every((m) => m === null), `${a} ${b}`)
  assert.deepEqual(misheardIn('We have two big dogs.', 'We have big dogs'), [null, null, '', null, null])
  assert.deepEqual(misheardIn('We ate big dogs.', 'We hate pig dogs'), [null, '', '', null])
})
test('an answer cut short or refused is a problem, never "well said"', () => {
  const ok = listened('Hello.')
  for (const bad of [{ status: 'incomplete', output: [] }, { status: 'completed', output: [{ type: 'message', content: [{ type: 'refusal' }] }] }, {}]) {
    assert.throws(() => verdictFrom(ok, bad, 'Hello.'))
    assert.throws(() => verdictFrom(bad, answer(), 'Hello.'))
  }
})
test('nothing is stored at OpenAI by request, and the sentence is given', () => {
  const body = requestFor('We have three children.', 'AAAA')
  assert.equal(body.store, false)
  assert.match(JSON.stringify(body), /We have three children\./)
  assert.equal(heardFor('AAAA').store, false)
})
test('a passing failure is asked again once, a refused key is not', async (t) => {
  const asked = (...statuses: number[]) => {
    let calls = 0
    t.mock.method(globalThis, 'fetch', async () => new Response('{}', { status: statuses[calls++] ?? 500 }))
    return checkKey('k').then(() => calls, () => -calls)
  }
  assert.equal(await asked(503, 200), 2)
  assert.equal(await asked(503, 503, 200), -2)
  assert.equal(await asked(401, 200), -1)
})
test('each refusal says what to do', () => {
  assert.match(problemFor(401), /clé/)
  assert.match(problemFor(429, 'insufficient_quota'), /crédit/)
  assert.match(problemFor(429), /minute/)
  assert.match(problemFor(500), /en ce moment/)
})
