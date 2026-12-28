import assert from 'node:assert/strict'
import { test } from 'node:test'
import { adviceFor, checkKey, problemFor, requestFor, verdictFrom } from './coach.ts'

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
  assert.match(advice('office', '/s/', '/z/'), /autrement que le modèle/)
  assert.match(advice('next', 'nekst', 'neks'), /manque un son/)
  assert.match(advice('bus', '', ''), /autrement que le modèle/)
})
const states = (v: ReturnType<typeof verdictFrom>) => v.words.map((w) => `${w.text}:${w.state}`).join(' ')
test('every word is right, to say again, or left alone when the model hesitates', () => {
  const said = 'I’m hungry, but they have three hats.'
  assert.equal(states(verdictFrom(answer(), 'I’m here.')), 'I’m:good here.:good')
  assert.deepEqual(verdictFrom(answer(['three', 'θ', 'f', false]), said).remarks, [])
  assert.match(states(verdictFrom(answer(['three', 'θ', 'f', false]), said)), /three:unsure hats\.:good/)
  const all = verdictFrom(answer(['Three', 'θ', 't'], ['they', 'ð', 'z'], ['they', 'eɪ', 'iː', false], ["I'm", 'm', 'n']), said)
  assert.equal(states(all), 'I’m:again hungry,:good but:good they:again have:good three:again hats.:good')
  assert.deepEqual(all.remarks.map((r) => r.word), ['I’m', 'they'])
  assert.match(all.remarks[1]!.advice, /«.z.»/)
})
test('several words named at once, or a word that is not in the sentence', () => {
  assert.equal(states(verdictFrom(answer(['half past', 'h', '']), 'At half past nine.')), 'At:good half:again past:again nine.:good')
  assert.deepEqual(verdictFrom(answer(['hat', 'h', '']), 'He has two hats.').remarks, [])
})
test('an answer cut short or refused is a problem, never "well said"', () => {
  assert.throws(() => verdictFrom({ status: 'incomplete', output: [] }, 'Hello.'))
  assert.throws(() => verdictFrom({ status: 'completed', output: [{ type: 'message', content: [{ type: 'refusal' }] }] }, 'Hello.'))
  assert.throws(() => verdictFrom({}, 'Hello.'))
})
test('nothing is stored at OpenAI by request, and the sentence is given', () => {
  const body = requestFor('We have three children.', 'AAAA')
  assert.equal(body.store, false)
  assert.match(JSON.stringify(body), /We have three children\./)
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
