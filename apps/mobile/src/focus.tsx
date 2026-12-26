import { useState } from 'react'
import { contentOf, go, type AppState } from './app.ts'
import { Back, Home, Title } from './screens.tsx'

/** The learner says what is hard or needed first. Only themes with lessons are offered: a promise without a lesson would be useless. */
/** Address: `<course>`, then the screen to go back to when it is not the learning one. */
export function Focus({ route, app }: { route: string; app: AppState }) {
  const [id = '', from = ''] = route.split('/')
  const content = contentOf(id)
  const [chosen, setChosen] = useState(() => app.profile.focus[id] ?? [])
  if (!content) return <Home app={app} />
  const { course } = content
  return (
    <main className="page">
      <Back to={from} />
      <Title>Mes priorités</Title>
      <p>Cochez ce que vous voulez travailler d’abord. Seules les révisions du jour passeront avant.</p>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          app.setFocus(id, chosen)
          go(from)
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
      <p className="muted">Il n’y a ici que les thèmes qui ont déjà des leçons.</p>
    </main>
  )
}
