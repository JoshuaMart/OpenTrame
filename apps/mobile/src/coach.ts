import type { Coach, Heard } from '@libreanglais/ui'

/** Pronunciation, listened to by OpenAI with the learner's own key. How it was measured: docs/agents/audit-cours.md. */
const ENDPOINT = 'https://api.openai.com/v1/responses'
const MODEL = 'gpt-6.3-astra'
const PATIENCE_MS = 20_000
/** More would discourage, and nobody corrects five sounds at once. */
const MOST = 2

/** What went wrong, in words for the learner. */
export class CoachProblem extends Error {}

interface Finding { word: string; expected_sound: string; heard_sound: string; sure: boolean }

const text = { type: 'string' }
const SCHEMA = {
  type: 'object',
  properties: {
    errors: {
      type: 'array',
      items: {
        type: 'object',
        properties: { word: text, expected_sound: text, heard_sound: text, sure: { type: 'boolean' } },
        required: ['word', 'expected_sound', 'heard_sound', 'sure'],
        additionalProperties: false,
      },
    },
  },
  required: ['errors'],
  additionalProperties: false,
}

/** `sound`: null for a question about a text only. */
export const asking = (sound: string | null, question: string, name: string, schema: object) => ({
  model: MODEL,
  store: false,
  reasoning: { effort: 'low' },
  max_output_tokens: 3000,
  input: [{ role: 'user', content: [...(sound === null ? [] : [{ type: 'input_audio', audio_url: `data:audio/wav;base64,${sound}` }]), { type: 'input_text', text: question }] }],
  text: { format: { type: 'json_schema', name, strict: true, schema } },
})

/** Is the learner understood? The model must not know the sentence: it would hear it in a silence. */
export const heardFor = (sound: string) =>
  asking(sound, 'Write down exactly the English words you hear, even if the sentence is strange or wrong. Do not correct it. Write numbers as words. If nobody speaks, return an empty text.', 'heard', {
    type: 'object', properties: { heard: text }, required: ['heard'], additionalProperties: false,
  })

/**
 * These words and this effort are the ones that were measured. Measure again before changing them.
 * Asked for every wrong sound, the model lists the accent itself: 12 answers out of 14 corrected a sentence it understood.
 */
export const requestFor = (sentence: string, sound: string) =>
  asking(sound, `A French speaker learning English was asked to say this sentence at a normal speed: "${sentence}"
Listen as a patient English speaker would. A French accent is fine and must not be reported: a French r, vowels a little different, rhythm, stress or intonation. Normal connected speech is fine too: linked words, weak forms, contractions, a t or d that is not released, no h in an unstressed he, him, her, has or have.
Report a word only if it sounds like another word or is hard to understand, or if one of these is clearly wrong: th said as s, z, t, d or f; h missing in a stressed word, or added; a final -s or -ed missing; a short i said as a long ee, or the reverse. If there is nothing of the kind, return an empty list. Set sure to false when you hesitate.`, 'verdict', SCHEMA)

export const plain = (s: string) => s.toLowerCase().replaceAll('’', "'").replace(/[^\p{L}\p{N}' ]/gu, '').trim()
/** Phonetic signs only. The model writes "omitted" or "dropped" for a sound that is missing. */
const signs = (s: string) => (/omit|drop|miss|silent|none|absent/i.test(s) ? '' : s.replace(/[^\p{L}ː]/gu, ''))

/** The part that differs: /laɪks/ and /laɪk/ give "s" and "". */
function differenceOf(expected: string, heard: string): [string, string] {
  const [a, b] = [[...signs(expected)], [...signs(heard)]]
  while (a.length && b.length && a[0] === b[0]) { a.shift(); b.shift() }
  while (a.length && b.length && a.at(-1) === b.at(-1)) { a.pop(); b.pop() }
  return [a.join(''), b.join('')]
}

/** Null when no rule is sure: the learner is then only told if the word was not understood. */
function wordsFor({ word, expected_sound, heard_sound }: Omit<Finding, 'sure'>): string | null {
  const [expected, heard] = differenceOf(expected_sound, heard_sound)
  const w = plain(word)
  if (/[θð]/.test(expected)) {
    const instead = /^[sztdfv]$/.test(heard) ? `On entend « ${heard} » au lieu de « th ».` : 'Le « th » ne s’entend pas bien.'
    return `${instead} Mettez le bout de la langue entre les dents, puis soufflez${expected.includes('ð') ? ' en faisant vibrer la gorge' : ''}.`
  }
  if (expected.startsWith('h') && !heard.includes('h')) return 'Le « h » ne s’entend pas. Soufflez un peu d’air au début du mot, comme sur une vitre.'
  if (!expected && heard === 'h') return 'On entend un « h » en trop. Commencez directement par la voyelle.'
  if (!heard && /s$/.test(w) && /^[ɪə]?[sz]$/.test(expected)) return 'Le « s » de la fin ne s’entend pas.'
  if (!heard && /ed$/.test(w) && /^[ɪə]?[td]$/.test(expected)) return 'La fin « -ed » ne s’entend pas.'
  if (expected === 'ɪ' && /^iː?$/.test(heard)) return 'Le « i » est trop long. Ici il est court et relâché, entre « i » et « é ».'
  if (/^iː?$/.test(expected) && heard === 'ɪ') return 'Le « i » est trop court. Tenez-le plus longtemps, en souriant.'
  return null
}

/** An English r is only an accent, until the word is taken for another: "right" for "white". */
function aboutR({ expected_sound, heard_sound }: Omit<Finding, 'sure'>): string | null {
  const [expected, heard] = differenceOf(expected_sound, heard_sound)
  if (!/^[rɹɻ]/.test(expected)) return null
  return `${/^[wʊ]/.test(heard) ? 'Le « r » ressemble à un « w ».' : 'Le « r » n’est pas assez anglais.'} Reculez la langue vers le fond, sans toucher le palais ni gratter la gorge.`
}
/** Written here and not by the model, so that an advice is never invented. `instead`: what a listener understood. */
export const adviceFor = (e: Omit<Finding, 'sure'>, instead?: string) =>
  [instead === undefined ? '' : instead ? `On comprend « ${instead} ».` : 'On ne comprend pas ce mot.', wordsFor(e) ?? (instead === undefined ? null : aboutR(e)) ?? 'Réécoutez-le.'].filter(Boolean).join(' ').replaceAll('« ', '«\u00a0').replaceAll(' »', '\u00a0»')

/** They sound the same: the model has to choose one without knowing the sentence. */
const SAME: Record<string, string> = Object.fromEntries(
  ['right write', 'to too two', 'for four', 'no know', 'by buy bye', 'here hear', 'see sea', 'meet meat', 'one won', 'our hour', 'week weak', 'where wear', 'son sun', 'new knew', 'read red', 'eight ate', 'there their', 'its it']
    .flatMap((l) => l.split(' ').map((w, _, all) => [w, all[0]!])),
)
/** "Don't" and "do not", "I'm" and "I am": the same words said. */
const tokensOf = (s: string) =>
  plain(s.replaceAll('-', ' '))
    .replace(/\bcan't\b|\bcannot\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not')
    .replace(/'m\b/g, ' am').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/'[sd]\b|'/g, '')
    .split(/\s+/).filter(Boolean).map((w) => SAME[w] ?? w)

/** For each word of the sentence: null when it was heard, or else what was heard in its place. */
export function misheardIn(sentence: string, heard: string): (string | null)[] {
  const words = sentence.split(/\s+/).map(tokensOf)
  const [a, b] = [words.flat(), tokensOf(heard)]
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) best[i]![j] = a[i] === b[j] ? 1 + best[i + 1]![j + 1]! : Math.max(best[i + 1]![j]!, best[i]![j + 1]!)
  /* Where each word of the sentence was found in what was heard. */
  const found = new Map<number, number>()
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) found.set(i++, j++)
    else if (best[i + 1]![j]! >= best[i]![j + 1]!) i++
    else j++
  }
  let at = 0
  return words.map((tokens) => {
    const from = at
    at += tokens.length
    if (tokens.every((_, k) => found.has(from + k))) return null
    /* Only between two words that were heard: further, it would be a guess. */
    const [left, right] = [from ? found.get(from - 1) : -1, at < a.length ? found.get(at) : b.length]
    return left === undefined || right === undefined || right - left > 3 ? '' : b.slice(left + 1, right).join(' ')
  })
}

export function read<T>(answer: unknown): T {
  const { status, output } = answer as { status?: string; output?: { type: string; content?: { type: string; text?: string }[] }[] }
  const written = output?.flatMap((o) => (o.type === 'message' ? (o.content ?? []) : [])).find((c) => c.type === 'output_text')?.text
  if (status !== 'completed' || !written) throw new Error(`No verdict: ${status}`)
  return JSON.parse(written) as T
}

/**
 * First: were they understood? A word that was understood is never wrong. A sound may still be worth working on, when a rule says how.
 * A word is to say again only if both questions agree, because a false correction is worse than a missed one.
 */
export function verdictFrom(listened: unknown, judged: unknown, sentence: string): Heard {
  const { heard } = read<{ heard: string }>(listened)
  const { errors } = read<{ errors: Finding[] }>(judged)
  const misheard = misheardIn(sentence, heard)
  if (misheard.filter((m) => m === null).length * 2 < misheard.length) return { recognised: false, said: heard.trim(), words: [], remarks: [] }
  const about = (token: string) => errors.filter((e) => e.sure && plain(token) && plain(e.word).split(' ').includes(plain(token)))
  const words = sentence.split(/\s+/).map((text, i) => {
    const found = about(text)
    if (misheard[i] !== null) return { text, state: found.length ? ('again' as const) : ('unsure' as const) }
    return { text, state: found.some(wordsFor) ? ('work' as const) : ('good' as const) }
  })
  /* The same sound in two words is one advice. While a word is not understood, only that one matters. */
  const remarks = new Map<string, { words: string[]; advice: string }>()
  const state = words.some((w) => w.state === 'again') ? 'again' : 'work'
  for (const [i, { text }] of words.entries()) {
    if (words[i]!.state !== state) continue
    const found = about(text)
    const advice = adviceFor(found.find(wordsFor) ?? found.find(aboutR) ?? found[0]!, misheard[i] ?? undefined)
    const word = text.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
    /* "The" said with a z and "this" with a t: one sound to learn, not two. */
    const sound = advice.includes('«\u00a0th\u00a0»') ? 'th' : advice
    const same = remarks.get(sound)
    if (!same) remarks.set(sound, { words: [word], advice })
    else if (!same.words.some((w) => plain(w) === plain(word))) same.words.push(word)
  }
  return { recognised: true, said: heard.trim(), words, remarks: [...remarks.values()].slice(0, MOST) }
}

export function problemFor(status: number, code?: string | null): string {
  if (status === 401) return 'OpenAI refuse cette clé. Elle est peut-être expirée ou mal copiée.'
  if (status === 403 || status === 404) return 'Cette clé n’a pas accès au modèle qui écoute la voix.'
  if (status === 429) return code === 'insufficient_quota' ? 'Il n’y a plus de crédit sur le compte OpenAI.' : 'Trop de demandes à la fois. Réessayez dans une minute.'
  return 'OpenAI ne répond pas bien en ce moment.'
}

/** Two answers out of fifty were a passing failure of the audio service. The same question then works. */
const RETRY_MS = 600

export async function ask(key: string, body: object, signal?: AbortSignal): Promise<unknown> {
  const patience = AbortSignal.timeout(PATIENCE_MS)
  const send = () => fetch(ENDPOINT, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: signal ? AbortSignal.any([signal, patience]) : patience,
  })
  let response: Response
  try {
    response = await send()
    if (response.status >= 500) {
      await new Promise((done) => setTimeout(done, RETRY_MS))
      response = await send()
    }
    if (response.ok) return await response.json()
  } catch (e) {
    if (signal?.aborted) throw e
    throw new CoachProblem(patience.aborted ? 'OpenAI met trop de temps à répondre.' : 'Pas de réponse d’OpenAI. Vérifiez le réseau.')
  }
  const code = await response.json().then((b: { error?: { code?: string } }) => b.error?.code, () => null)
  throw new CoachProblem(problemFor(response.status, code))
}

/** A real but tiny question: a key can exist and still have no credit or no access to the model. */
export const checkKey = (key: string) => ask(key, { model: MODEL, store: false, reasoning: { effort: 'low' }, max_output_tokens: 16, input: 'ok' })

export const base64 = (sound: Blob) =>
  new Promise<string>((done, fail) => {
    const reader = new FileReader()
    reader.onload = () => done((reader.result as string).split(',')[1]!)
    reader.onerror = () => fail(reader.error)
    reader.readAsDataURL(sound)
  })

export const coachWith = (key: string): Coach => ({
  correct: async (sound, sentence, signal) => {
    const file = await base64(sound)
    const [listened, judged] = await Promise.all([ask(key, heardFor(file), signal), ask(key, requestFor(sentence, file), signal)])
    try {
      return verdictFrom(listened, judged, sentence)
    } catch (e) {
      console.error(e)
      throw new CoachProblem('La réponse d’OpenAI n’est pas lisible.')
    }
  },
  explain: (e) => (e instanceof CoachProblem ? e.message : 'La correction n’a pas marché.'),
})
