import assert from 'node:assert/strict'
import { test } from 'node:test'
import { STORIES } from './stories.ts'
import { usable, voiceFor, type Voice } from './voices.ts'

const voice = (name: string, lang: string, more: Partial<Voice> = {}): Voice => ({ name, lang, online: false, missing: false, ...more })
const pickVoice = (voices: Voice[], lang: string) => voiceFor(usable(voices, lang))
const american = voice('en-us-x-iob-local', 'en-US')
const liked = voice('en-us-x-iom-local', 'en-US')
const british = voice('en-gb-x-gba-local', 'en-GB')

test('a British voice comes first', () => assert.equal(pickVoice([american, liked, british], 'en'), british))
test('a British voice that is not downloaded is left out', () => assert.equal(pickVoice([american, liked, { ...british, missing: true }], 'en'), liked))
test('an online voice is never used', () => assert.equal(pickVoice([{ ...british, online: true }], 'en'), null))
test('another country is better than nothing', () => assert.equal(pickVoice([voice('en-au', 'en-AU')], 'en')?.name, 'en-au'))
test('another language is never used', () => assert.equal(pickVoice([voice('fr', 'fr-FR')], 'en'), null))

/* What a Galaxy S23 Ultra has: American voices only. */
const phone = usable(['iob', 'iog', 'iol', 'iom', 'sfg', 'tpc', 'tpd', 'tpf'].map((c) => voice(`en-us-x-${c}-local`, 'en-US')).concat(voice('en-US-language', 'en-US')), 'en')
const nameFor = (...by: Parameters<typeof voiceFor>[1] & object) => voiceFor(phone, by)!.name
test('the models to repeat keep the voice that was liked', () => assert.equal(voiceFor(phone)?.name, liked.name))
test('women have a woman’s voice, and five different ones', () => {
  const all = [0, 1, 2, 3, 4].map((n) => nameFor('female', n))
  assert.equal(new Set(all).size, 5)
  for (const name of all) assert.match(name, /-(iob|iog|sfg|tpc|tpf)-/)
  assert.equal(nameFor('female', 5), all[0])
})
test('men do not take the voice of the models when there is another one', () => {
  assert.deepEqual([nameFor('male', 0), nameFor('male', 1)], ['en-us-x-iol-local', 'en-us-x-tpd-local'])
  assert.equal(voiceFor([liked, american], ['male', 1]), liked)
})
test('a phone with unknown voices keeps one for everybody', () => assert.equal(voiceFor([voice('english-1', 'en-GB')], ['female', 2])?.name, 'english-1'))
test('every English character has a voice, and one face has one voice', () => {
  const faces = new Map<string, string>()
  for (const [who, { voice: by, ...face }] of Object.entries(STORIES['english-fr']!.cast)) {
    assert.ok(by, `no voice for ${who}`)
    if (!who.includes('/')) continue
    const key = JSON.stringify(face)
    assert.equal(faces.get(key) ?? String(by), String(by), who)
    faces.set(key, String(by))
  }
})
