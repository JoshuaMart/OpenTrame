import { useState } from 'react'
import { contentOf, go, type AppState } from './app.ts'
import { Home, theme, Title } from './screens.tsx'

/** The learner says what is hard or needed first. Only themes with lessons are offered: a promise without a lesson would be useless. */
export function Focus({ id, app }: { id: string; app: AppState }) {
  const content = contentOf(id)
  const [chosen, setChosen] = useState(() => app.profile.focus[id] ?? [])
  if (!content) return <Home app={app} />
  const { course } = content
  return (
    <main className="page" style={theme(course)}>
      <a className="link" href="#path">Retour</a>
      <Title>Mes priorités</Title>
      <p>Les thèmes cochés passent en premier, après les révisions du jour. Vous pouvez changer d’avis à tout moment.</p>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          app.setFocus(id, chosen)
          go('')
        }}
      >
        <fieldset className="stack">
          <legend>Que voulez-vous travailler en premier ?</legend>
          {course.themes.map((t) => (
            <label className="check" key={t.id}>
              <input
                type="checkbox"
                checked={chosen.includes(t.id)}
                onChange={(e) => setChosen(e.target.checked ? [...chosen, t.id] : chosen.filter((c) => c !== t.id))}
              />
              <span>
                <b>{t.title}</b>
                <small>{course.skills.filter((s) => s.theme === t.id).map((s) => s.title).join(' · ')}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <button type="submit" className="primary">Enregistrer</button>
      </form>
      <p className="muted">Seuls les thèmes qui ont déjà des leçons sont proposés.</p>
    </main>
  )
}
