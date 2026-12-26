import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pickVoice, type Voice } from './voices.ts'

const voice = (name: string, lang: string, more: Partial<Voice> = {}): Voice => ({ name, lang, online: false, missing: false, ...more })
const american = voice('en-us-x-iob-local', 'en-US')
const liked = voice('en-us-x-iom-local', 'en-US')
const british = voice('en-gb-x-gba-local', 'en-GB')

test('a British voice comes first', () => assert.equal(pickVoice([american, liked, british], 'en'), british))
test('a British voice that is not downloaded is left out', () => assert.equal(pickVoice([american, liked, { ...british, missing: true }], 'en'), liked))
test('an online voice is never used', () => assert.equal(pickVoice([{ ...british, online: true }], 'en'), null))
test('another country is better than nothing', () => assert.equal(pickVoice([voice('en-au', 'en-AU')], 'en')?.name, 'en-au'))
test('another language is never used', () => assert.equal(pickVoice([voice('fr', 'fr-FR')], 'en'), null))
