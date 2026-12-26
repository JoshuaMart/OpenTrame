import assert from 'node:assert/strict'
import { test } from 'node:test'
import { adviceFor, problemFor, remarksFrom, requestFor } from './coach.ts'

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
test('keeps what the model is sure of, in the order of the sentence, two at most', () => {
  const said = 'I’m hungry, but they have three hats.'
  assert.deepEqual(remarksFrom(answer(), said), { remarks: [], more: false })
  assert.deepEqual(remarksFrom(answer(['three', 'θ', 'f', false]), said).remarks, [])
  const all = remarksFrom(answer(['Three', 'θ', 't'], ['they', 'ð', 'z'], ['they', 'eɪ', 'iː'], ['I’m', 'm', 'n']), said)
  assert.deepEqual(all.remarks.map((r) => r.word), ['I’m', 'they'])
  assert.match(all.remarks[1]!.advice, /«.z.»/)
  assert.equal(all.more, true)
})
test('a word that is not in the sentence is left out', () => assert.deepEqual(remarksFrom(answer(['hat', 'h', '']), 'He has two hats.').remarks, []))
test('an answer cut short or refused is a problem, never "nothing to correct"', () => {
  assert.throws(() => remarksFrom({ status: 'incomplete', output: [] }, 'Hello.'))
  assert.throws(() => remarksFrom({ status: 'completed', output: [{ type: 'message', content: [{ type: 'refusal' }] }] }, 'Hello.'))
  assert.throws(() => remarksFrom({}, 'Hello.'))
})
test('nothing is stored at OpenAI by request, and the sentence is given', () => {
  const body = requestFor('We have three children.', 'AAAA')
  assert.equal(body.store, false)
  assert.match(JSON.stringify(body), /We have three children\./)
})
test('each refusal says what to do', () => {
  assert.match(problemFor(401), /clé/)
  assert.match(problemFor(429, 'insufficient_quota'), /crédit/)
  assert.match(problemFor(429), /minute/)
  assert.match(problemFor(500), /en ce moment/)
})
