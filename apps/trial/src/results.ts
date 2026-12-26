import type { Summary } from './measure.ts'

export const CONDITIONS = {
  normal: 'Normal',
  talkback: 'TalkBack',
  passwords: 'Gestionnaire de mots de passe',
} as const
export type Condition = keyof typeof CONDITIONS

export const TESTS = { line: 'Ligne animée', board: 'Échiquier' } as const
export type TestId = keyof typeof TESTS

export interface Result {
  id: number
  test: TestId
  condition: Condition
  summary: Summary
}

/** Good enough for a trial. The real app must not keep progress here, see docs/agents/architecture.md. */
const KEY = 'trial-results'

export function loadResults(): Result[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Result[]
  } catch {
    return []
  }
}

export function saveResults(results: Result[]) {
  localStorage.setItem(KEY, JSON.stringify(results))
}

const number = (n: number, digits = 0) =>
  n.toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits })

const VERDICTS: Record<Summary['verdict'], string> = {
  pass: '✓ Réussi',
  fail: '✕ Échoué',
  tooShort: '– Trop court pour conclure',
}

export const verdictOf = ({ test, condition, summary }: Result) =>
  test === 'board' && condition !== 'talkback' && (summary.inputDelayMs === null || summary.verdict === 'tooShort')
    ? '– Pas assez de glissement pour conclure'
    : VERDICTS[summary.verdict]

export const describe = (s: Summary) =>
  [
    /* Rounded down: 94.96 % must not read as 95 %. */
    `Images à temps : ${number(Math.floor(s.onTime * 1000) / 10, 1)} % (il en faut 95)`,
    `Plus long blocage : ${number(Math.ceil(s.longestMs))} ms (100 au maximum)`,
    s.inputDelayMs !== null && `Retard sur le doigt : ${number(s.inputDelayMs, 1)} ms`,
    `Mouvement mesuré : ${number(s.activeMs / 1000, 1)} s, écran à ${s.refreshHz} images par seconde`,
  ].filter((line) => line !== false)

export const asText = (results: Result[]) =>
  [
    'OpenTrame, essai de fluidité',
    navigator.userAgent,
    `Écran : ${innerWidth} × ${innerHeight}, densité ${number(devicePixelRatio, 2)}`,
    ...results.map((r) =>
      ['', `${TESTS[r.test]}, ${CONDITIONS[r.condition]} : ${verdictOf(r)}`, ...describe(r.summary)].join('\n'),
    ),
  ].join('\n')
