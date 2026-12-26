import { useRef, useState } from 'react'
import { go, REPOSITORY, type AppState } from './app.ts'
import { Title } from './screens.tsx'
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

export function Settings({ app }: { app: AppState }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const empty = !app.attempts.length && !app.profile.followed.length && !app.profile.ratings.length
  return (
    <main className="page">
      <Title>Réglages</Title>
      <h2>Ma progression</h2>
      <ul className="rows">
        <li>
          <a href="#backup">
            <span><b>Sauvegarde</b><small>Créer une copie, ou en reprendre une</small></span>
            <u>Ouvrir</u>
          </a>
        </li>
      </ul>
      <button type="button" className="danger" disabled={empty} onClick={() => { setFailed(false); dialog.current?.showModal() }}>
        Remettre à zéro
      </button>
      <p className="muted">{empty ? 'Il n’y a rien à effacer pour l’instant.' : 'Vous repartirez de la toute première ouverture. On vous demandera de confirmer.'}</p>

      <h2>À propos</h2>
      <p>OpenTrame est libre et gratuit. L’histoire et les leçons ont été écrites avec l’IA, et personne ne les a encore relues.</p>
      <a className="link" href="#intro/1">Revoir la présentation</a>
      <a className="link" href={REPOSITORY} target="_blank" rel="noreferrer">Voir le projet</a>

      <dialog ref={dialog} aria-labelledby="reset-title" onCancel={(e) => busy && e.preventDefault()}>
        <h2 id="reset-title">Tout effacer{'\u00a0'}?</h2>
        <p>{contents(app)}. C’est définitif, sauf si vous avez une copie.</p>
        {failed && <p role="alert"><b>L’effacement n’a pas abouti. Fermez l’application, puis rouvrez-la pour voir ce qui reste.</b></p>}
        <button type="button" className="primary" autoFocus disabled={busy} onClick={() => dialog.current?.close()}>Garder ma progression</button>
        <a className="secondary" href="#backup">Faire une copie d’abord</a>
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
          Tout effacer
        </button>
      </dialog>
    </main>
  )
}
