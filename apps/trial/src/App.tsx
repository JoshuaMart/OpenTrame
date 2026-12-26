import { useCallback, useState, useSyncExternalStore } from 'react'
import { ChessExercise, EnglishExercise } from './exercises.tsx'
import type { Summary } from './measure.ts'
import { asText, CONDITIONS, describe, loadResults, saveResults, TESTS, verdictOf, type Condition, type Result, type TestId } from './results.ts'
import { Screen } from './Screen.tsx'
import { BoardTest, LineTest } from './tests.tsx'

/* The address keeps the current screen, so the Android back button works. */
const useRoute = () =>
  useSyncExternalStore(
    (notify) => {
      addEventListener('hashchange', notify)
      return () => removeEventListener('hashchange', notify)
    },
    () => location.hash.slice(1),
  )

export function App() {
  const route = useRoute()
  const [condition, setCondition] = useState<Condition>('normal')
  const [results, setResults] = useState(loadResults)
  const [copied, setCopied] = useState<string | null>(null)

  const update = (next: Result[]) => {
    setResults(next)
    saveResults(next)
    setCopied(null)
  }

  const finish = useCallback(
    (test: TestId, summary: Summary) => {
      const next = [{ id: Date.now(), test, condition, summary }, ...loadResults()]
      setResults(next)
      saveResults(next)
      setCopied(null)
      location.hash = ''
    },
    [condition],
  )
  const finishLine = useCallback((s: Summary) => finish('line', s), [finish])
  const finishBoard = useCallback((s: Summary) => finish('board', s), [finish])

  if (route === 'line') return <LineTest onDone={finishLine} />
  if (route === 'board') return <BoardTest onDone={finishBoard} countTaps={condition === 'talkback'} />
  if (route === 'english') return <EnglishExercise />
  if (route === 'chess') return <ChessExercise />

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(asText(results))
      setCopied('Résultats copiés.')
    } catch {
      setCopied('La copie a échoué. Faites une capture d’écran.')
    }
  }

  return (
    <Screen title="Essai de fluidité" home>
      <p>Cette application sert à choisir la technique d’OpenTrame. Elle ne contient pas de cours.</p>

      <fieldset>
        <legend>Dans quelle situation êtes-vous ?</legend>
        {(Object.keys(CONDITIONS) as Condition[]).map((c) => (
          <label key={c}>
            <input type="radio" name="condition" checked={condition === c} onChange={() => setCondition(c)} />
            {CONDITIONS[c]}
          </label>
        ))}
      </fieldset>

      <h2>Mesurer</h2>
      <nav className="menu" aria-label="Mesures">
        <a className="primary" href="#line">{TESTS.line}<small>13 s</small></a>
        <a className="primary" href="#board">{TESTS.board}<small>30 s</small></a>
      </nav>

      <h2>Essayer un exercice</h2>
      <nav className="menu" aria-label="Exercices">
        <a className="secondary" href="#english">Anglais, present perfect</a>
        <a className="secondary" href="#chess">Échecs, mat du couloir</a>
      </nav>

      <h2>Résultats</h2>
      {results.length === 0 ? (
        <p className="muted">Aucune mesure pour l’instant.</p>
      ) : (
        <>
          <ul className="results">
            {results.map((r) => (
              <li key={r.id}>
                <h3>{TESTS[r.test]}, {CONDITIONS[r.condition]}</h3>
                <p className={`verdict ${verdictOf(r).startsWith('–') ? 'tooShort' : r.summary.verdict}`}>{verdictOf(r)}</p>
                {describe(r.summary).map((line) => <p key={line}>{line}</p>)}
              </li>
            ))}
          </ul>
          <div className="row">
            <button className="secondary" onClick={() => update([])}>Effacer</button>
            <button className="primary" onClick={() => void copy()}>Copier les résultats</button>
          </div>
          <p role="status">{copied}</p>
        </>
      )}
    </Screen>
  )
}
