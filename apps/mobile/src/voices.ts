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

/** The best voice that works without a network, or null. */
export function pickVoice(voices: readonly Voice[], lang: string): Voice | null {
  const countries = COUNTRIES[lang] ?? []
  const rank = (v: Voice) => {
    const place = countries.indexOf(v.lang.split(/[-_]/)[1] ?? '')
    return (place < 0 ? countries.length : place) * 2 + (LIKED.includes(v.name) ? 0 : 1)
  }
  return voices
    .filter((v) => !v.online && !v.missing && v.lang.split(/[-_]/)[0] === lang)
    .toSorted((a, b) => rank(a) - rank(b) || (a.name < b.name ? -1 : 1))[0] ?? null
}
