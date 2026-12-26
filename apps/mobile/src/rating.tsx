import { RATING_MAX, RATING_MIN, ratingHistory, type Rating } from '@opentrame/progress'
import { useState } from 'react'
import { contentOf, go, type AppState } from './app.ts'
import { Home, theme, Title } from './screens.tsx'
import { shortDate, SITES, sourceOf, SPEEDS } from './words.ts'

const entries = <K extends string>(names: Record<K, string>) => Object.entries(names) as [K, string][]

export function RatingForm({ id, app }: { id: string; app: AppState }) {
  const content = contentOf(id)
  const own = app.profile.ratings.filter((r) => r.courseId === id).toSorted((a, b) => Date.parse(b.at) - Date.parse(a.at))
  const last = ratingHistory(app.profile.ratings, id).at(-1)
  const [value, setValue] = useState('')
  const [site, setSite] = useState<Rating['site']>(last?.site ?? 'chess.com')
  const [speed, setSpeed] = useState<Rating['speed']>(last?.speed ?? 'rapid')
  const [problem, setProblem] = useState('')
  if (!content || content.course.metric !== 'rating') return <Home app={app} />
  return (
    <main className="page" style={theme(content.course)}>
      <a className="link" href="#">Retour</a>
      <Title>Mon Elo</Title>
      <p>Recopiez l’Elo affiché par le site où vous jouez. OpenTrame ne le calcule pas et ne se connecte à aucun site.</p>
      <form
        className="stack"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          const n = Number(value.trim())
          if (!/^\d+$/.test(value.trim()) || n < RATING_MIN || n > RATING_MAX) return setProblem(`Écrivez un nombre entre ${RATING_MIN} et ${RATING_MAX}.`)
          app.rate({ courseId: id, value: n, site, speed })
          go('')
        }}
      >
        <label className="choice">
          Elo
          <input inputMode="numeric" autoComplete="off" maxLength={4} value={value} aria-invalid={problem !== ''} aria-describedby="elo-problem" onChange={(e) => { setValue(e.target.value); setProblem('') }} />
        </label>
        <p id="elo-problem" role="alert" className="status">{problem}</p>
        <label className="choice">
          Site
          <select value={site} onChange={(e) => setSite(e.target.value as Rating['site'])}>
            {entries(SITES).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>
        <label className="choice">
          Cadence
          <select value={speed} onChange={(e) => setSpeed(e.target.value as Rating['speed'])}>
            {entries(SPEEDS).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>
        <button type="submit" className="primary">Enregistrer</button>
      </form>
      <p className="muted">L’Elo change d’un site et d’une cadence à l’autre. La ligne ne relie que des Elo de même origine.</p>
      {own.length > 0 && (
        <>
          <h2>Elo déjà saisis</h2>
          <ul className="rows">
            {own.map((r) => (
              <li key={r.id}>
                <span><b>{r.value}</b><small>{sourceOf(r)}, {shortDate(r.at.slice(0, 10))}</small></span>
                <button type="button" className="secondary small" aria-label={`Supprimer : ${r.value}, ${sourceOf(r)}, ${shortDate(r.at.slice(0, 10))}`} onClick={() => app.unrate(r.id)}>Supprimer</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
