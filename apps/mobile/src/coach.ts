import type { Coach, Heard as Verdict } from '@opentrame/ui'

/** Pronunciation, listened to by OpenAI with the learner's own key. How it was measured: docs/agents/audit-cours.md. */
const ENDPOINT = 'https://api.openai.com/v1/responses'
const MODEL = 'gpt-6.3-astra'
const PATIENCE_MS = 20_000
/** More would discourage, and nobody corrects five sounds at once. */
const MOST = 2

/** What went wrong, in words for the learner. */
export class CoachProblem extends Error {}

interface Heard { word: string; expected_sound: string; heard_sound: string; sure: boolean }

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

/**
 * These words and this effort are the ones that were measured. Measure again before changing them.
 * Asked for every wrong sound, the model lists the accent itself: 12 answers out of 14 corrected a sentence it understood.
 */
export const requestFor = (sentence: string, sound: string) => ({
  model: MODEL,
  store: false,
  reasoning: { effort: 'low' },
  max_output_tokens: 3000,
  input: [{
    role: 'user',
    content: [
      { type: 'input_audio', audio_url: `data:audio/wav;base64,${sound}` },
      {
        type: 'input_text',
        text: `A French speaker learning English was asked to say this sentence at a normal speed: "${sentence}"
Listen as a patient English speaker would. A French accent is fine and must not be reported: a French r, vowels a little different, rhythm, stress or intonation. Normal connected speech is fine too: linked words, weak forms, contractions, a t or d that is not released, no h in an unstressed he, him, her, has or have.
Report a word only if it sounds like another word or is hard to understand, or if one of these is clearly wrong: th said as s, z, t, d or f; h missing in a stressed word, or added; a final -s or -ed missing; a short i said as a long ee, or the reverse. If there is nothing of the kind, return an empty list. Set sure to false when you hesitate.`,
      },
    ],
  }],
  text: { format: { type: 'json_schema', name: 'verdict', strict: true, schema: SCHEMA } },
})

const plain = (s: string) => s.toLowerCase().replaceAll('’', "'").replace(/[^\p{L}\p{N}' ]/gu, '').trim()
/** Phonetic signs only. The model writes "omitted" or "dropped" for a sound that is missing. */
const signs = (s: string) => (/omit|drop|miss|silent|none|absent/i.test(s) ? '' : s.replace(/[^\p{L}ː]/gu, ''))

/** The part that differs: /laɪks/ and /laɪk/ give "s" and "". */
function differenceOf(expected: string, heard: string): [string, string] {
  const [a, b] = [[...signs(expected)], [...signs(heard)]]
  while (a.length && b.length && a[0] === b[0]) { a.shift(); b.shift() }
  while (a.length && b.length && a.at(-1) === b.at(-1)) { a.pop(); b.pop() }
  return [a.join(''), b.join('')]
}

function wordsFor({ word, expected_sound, heard_sound }: Omit<Heard, 'sure'>): string {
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
  if (expected && !heard) return 'Il manque un son dans ce mot. Réécoutez-le.'
  return 'Ce mot sonne autrement que le modèle. Réécoutez-le.'
}

/** Written here and not by the model, so that an advice is never invented. */
export const adviceFor = (e: Omit<Heard, 'sure'>) => wordsFor(e).replaceAll('« ', '«\u00a0').replaceAll(' »', '\u00a0»')

/**
 * Every word of the sentence, and an advice for the first ones to say again.
 * A word the model hesitates about is neither right nor wrong: a false correction is worse than a missed one.
 */
export function verdictFrom(answer: unknown, sentence: string): Verdict {
  const { status, output } = answer as { status?: string; output?: { type: string; content?: { type: string; text?: string }[] }[] }
  const written = output?.flatMap((o) => (o.type === 'message' ? (o.content ?? []) : [])).find((c) => c.type === 'output_text')?.text
  if (status !== 'completed' || !written) throw new Error(`No verdict: ${status}`)
  const { errors } = JSON.parse(written) as { errors: Heard[] }
  const about = (token: string) => errors.filter((e) => plain(token) && plain(e.word).split(' ').includes(plain(token)))
  const words = sentence.split(/\s+/).map((text) => {
    const found = about(text)
    return { text, state: found.some((e) => e.sure) ? ('again' as const) : found.length ? ('unsure' as const) : ('good' as const) }
  })
  const again = [...new Set(words.flatMap((w) => (w.state === 'again' ? [w.text.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')] : [])))]
  return { words, remarks: again.slice(0, MOST).map((word) => ({ word, advice: adviceFor(about(word).find((e) => e.sure)!) })) }
}

export function problemFor(status: number, code?: string | null): string {
  if (status === 401) return 'OpenAI refuse cette clé. Elle est peut-être expirée ou mal copiée.'
  if (status === 403 || status === 404) return 'Cette clé n’a pas accès au modèle qui écoute la voix.'
  if (status === 429) return code === 'insufficient_quota' ? 'Il n’y a plus de crédit sur le compte OpenAI.' : 'Trop de demandes à la fois. Réessayez dans une minute.'
  return 'OpenAI ne répond pas bien en ce moment.'
}

/** Two answers out of fifty were a passing failure of the audio service. The same question then works. */
const RETRY_MS = 600

async function ask(key: string, body: object, signal?: AbortSignal): Promise<unknown> {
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

const base64 = (sound: Blob) =>
  new Promise<string>((done, fail) => {
    const reader = new FileReader()
    reader.onload = () => done((reader.result as string).split(',')[1]!)
    reader.onerror = () => fail(reader.error)
    reader.readAsDataURL(sound)
  })

export const coachWith = (key: string): Coach => ({
  correct: async (sound, sentence, signal) => {
    const answer = await ask(key, requestFor(sentence, await base64(sound)), signal)
    try {
      return verdictFrom(answer, sentence)
    } catch (e) {
      console.error(e)
      throw new CoachProblem('La réponse d’OpenAI n’est pas lisible.')
    }
  },
  explain: (e) => (e instanceof CoachProblem ? e.message : 'La correction n’a pas marché.'),
})
