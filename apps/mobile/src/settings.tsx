import { Icon, type IconName } from '@opentrame/ui'
import { useRef, useState, type ReactNode } from 'react'
import { go, REPOSITORY, type AppState } from './app.ts'
import { Title } from './screens.tsx'
import { playResult } from './sound.ts'
import { plural } from './words.ts'

/** Everything the learner is about to lose, counted. */
function contents({ attempts, profile }: AppState): string {
  const parts = [
    plural(attempts.length, 'réponse'),
    ...(profile.followed.length ? [plural(profile.followed.length, 'cours suivi', 'cours suivis')] : []),
    ...(profile.ratings.length ? [plural(profile.ratings.length, 'Elo saisi', 'Elo saisis')] : []),
  ]
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} et ${parts.at(-1)}` : parts[0]!
}

const Row = ({ icon, title, about, to, out = false }: { icon: IconName; title: string; about?: ReactNode; to: string; out?: boolean }) => (
  <li>
    <a href={to} {...(out ? { target: '_blank', rel: 'noreferrer' } : {})}>
      <span className="tile"><Icon name={icon} /></span>
      <span><b>{title}</b>{about && <small>{about}</small>}</span>
      <Icon name={out ? 'out' : 'next'} />
    </a>
  </li>
)

/** What can be lost comes first. What erases comes last. */
export function Settings({ app }: { app: AppState }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const empty = !app.voiceKey && !app.attempts.length && !app.profile.followed.length && !app.profile.ratings.length
  const { active } = app
  const themes = active?.course.themes ?? []
  const focus = themes.filter((t) => app.profile.focus[active!.course.id]?.includes(t.id))
  return (
    <main className="page settings">
      <Title>Réglages</Title>

      <section className="safe">
        <span className="tile"><Icon name="phone" /></span>
        <div>
          <b>Votre progression est sur ce téléphone</b>
          <p>{empty ? 'Rien à sauvegarder pour l’instant.' : `${contents(app)}. Gardez une copie ailleurs, au cas où.`}</p>
        </div>
        <a className={empty ? 'secondary' : 'primary'} href="#backup"><Icon name="save" />{empty ? 'Reprendre une copie' : 'Sauvegarder'}</a>
      </section>

      <h2>Apprentissage</h2>
      <ul className="group">
        {themes.length > 1 && (
          <Row icon="focus" title="Thèmes prioritaires" about={focus.length ? focus.map((t) => t.title).join(', ') : `Aucun pour l’instant, en ${active!.course.title.toLowerCase()}`} to={`#focus/${active!.course.id}/settings`} />
        )}
        <Row icon="mic" title="Correction de la prononciation" about={app.voiceKey ? 'Activée, avec votre clé OpenAI' : 'Désactivée. Une IA écoute vos phrases à voix haute'} to="#pronunciation" />
        <li>
          <button
            type="button"
            role="switch"
            aria-checked={app.profile.sounds}
            onClick={() => {
              app.setSounds(!app.profile.sounds)
              if (!app.profile.sounds) playResult('right')
            }}
          >
            <span className="tile"><Icon name="listen" /></span>
            <span><b>Sons des réponses</b><small>Un son court quand c’est juste, un autre quand c’est faux</small></span>
            <i className="switch" />
          </button>
        </li>
      </ul>

      <h2>À propos</h2>
      <ul className="group">
        <Row icon="tour" title="Revoir la présentation" to="#intro/1" />
        <Row icon="code" title="Voir le projet" about="Libre et gratuit" to={REPOSITORY} out />
      </ul>
      <p className="muted fine">L’histoire et les leçons ont été écrites avec l’IA, et personne ne les a encore relues.</p>

      <ul className="group last">
        <li>
          <button type="button" className="erase" disabled={empty} onClick={() => { setFailed(false); dialog.current?.showModal() }}>
            <span className="tile"><Icon name="trash" /></span>
            <span><b>Remettre à zéro</b><small>{empty ? 'Il n’y a rien à effacer pour l’instant' : 'Efface tout, après confirmation'}</small></span>
          </button>
        </li>
      </ul>

      <dialog ref={dialog} aria-labelledby="reset-title" onCancel={(e) => busy && e.preventDefault()}>
        <h2 id="reset-title">Tout effacer{'\u00a0'}?</h2>
        <p>{contents(app)}. C’est définitif, sauf si vous avez une copie.{app.voiceKey && ' Votre clé OpenAI sera effacée aussi, et elle n’est pas dans la copie.'}</p>
        {failed && <p role="alert"><b>L’effacement n’a pas abouti. Fermez l’application, puis rouvrez-la pour voir ce qui reste.</b></p>}
        <button type="button" className="primary" autoFocus disabled={busy} onClick={() => dialog.current?.close()}>Garder ma progression</button>
        <a className="secondary" href="#backup"><Icon name="save" />Faire une copie d’abord</a>
        <button
          type="button"
          className="danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            try {
              await app.reset()
              go('')
            } catch (e) {
              console.error(e)
              setFailed(true)
              setBusy(false)
            }
          }}
        >
          <Icon name="trash" />
          Tout effacer
        </button>
      </dialog>
    </main>
  )
}
