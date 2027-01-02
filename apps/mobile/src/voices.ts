import type { Timbre } from '@libreanglais/ui'

export interface Voice {
  name: string
  /** Language and country, such as "en-GB". */
  lang: string
  /** Sends the sentence to a server. Never used. */
  online: boolean
  /** Listed by the phone, but not downloaded. */
  missing: boolean
}

/** Countries tried in order: the English scenes are set in the United Kingdom and Ireland. */
const COUNTRIES: Record<string, readonly string[]> = { en: ['GB', 'US'] }
/** Judged natural enough by the maintainer on a real phone, before the others of the same country. */
const LIKED: readonly string[] = ['en-us-x-iom-local']

/**
 * Android does not say how a voice sounds. These are the codes in the names of Google's English voices, such as "en-us-x-tpc-local".
 * From the list of the Readium project: https://github.com/readium/speech/blob/HEAD/json/en.json
 */
const KINDS: Record<Timbre[0], readonly string[]> = {
  female: ['tpc', 'iob', 'iog', 'tpf', 'sfg', 'gba', 'gbc', 'gbg', 'aua', 'auc', 'ena', 'enc'],
  male: ['iom', 'iol', 'tpd', 'rjs', 'gbb', 'gbd', 'aub', 'aud', 'end', 'ene'],
}

/** The best voices that work without a network, the best one first. */
export function usable(voices: readonly Voice[], lang: string): Voice[] {
  const countries = COUNTRIES[lang] ?? []
  const rank = (v: Voice) => {
    const place = countries.indexOf(v.lang.split(/[-_]/)[1] ?? '')
    return (place < 0 ? countries.length : place) * 2 + (LIKED.includes(v.name) ? 0 : 1)
  }
  return voices
    .filter((v) => !v.online && !v.missing && v.lang.split(/[-_]/)[0] === lang)
    .toSorted((a, b) => rank(a) - rank(b) || (a.name < b.name ? -1 : 1))
}

/**
 * The voice of a character, from `usable`. The first one says the models to repeat: a character only takes it when no other fits.
 * A phone where no voice is known to be of this kind keeps one voice for everybody.
 */
export function voiceFor(voices: readonly Voice[], by?: Timbre): Voice | null {
  const usual = voices[0] ?? null
  if (!by) return usual
  const [kind, which] = by
  const fit = voices.filter((v) => KINDS[kind].includes(v.name.split('-x-')[1]?.split('-')[0] ?? ''))
  const others = fit.filter((v) => v !== usual)
  return others[which % others.length] ?? fit[0] ?? usual
}
