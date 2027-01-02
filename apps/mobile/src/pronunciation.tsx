import { Icon, Stage, type Staging } from '@libreanglais/ui'
import { useState } from 'react'
import type { AppState } from './app.ts'
import { checkKey, CoachProblem } from './coach.ts'
import { Back, Title } from './screens.tsx'

/** What leaves the phone is said before the key is asked. */
export const Facts = () => (
  <>
    <h2>Ce qui part du téléphone</h2>
    <ul className="facts">
      <li>Vos phrases enregistrées, et le texte de vos conversations, vont directement à OpenAI, qui peut les garder jusqu’à 30 jours. <a href="https://developers.openai.com/api/docs/guides/your-data" target="_blank" rel="noreferrer">Ses règles</a></li>
      <li>Votre clé reste chiffrée sur ce téléphone.</li>
      <li>OpenAI facture l’usage sur votre compte. Vous pouvez y fixer une limite.</li>
    </ul>
  </>
)

/** The key is tried before it is kept. Once kept, `app.voiceKey` changes and the screen with it. */
export function KeyForm({ app }: { app: AppState }) {
  const [key, setKey] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  const activate = async () => {
    const value = key.trim()
    if (!value) return setProblem('Collez votre clé OpenAI.')
    if (!/^[\x21-\x7e]+$/.test(value)) return setProblem('Cette clé contient un espace ou un caractère inattendu. Copiez-la de nouveau.')
    if (!agreed) return setProblem('Cochez la case pour accepter l’envoi de votre voix.')
    setBusy(true)
    setProblem('')
    try {
      await checkKey(value)
      await app.setVoiceKey(value)
    } catch (e) {
      setProblem(e instanceof CoachProblem ? e.message : 'La clé n’a pas pu être enregistrée sur ce téléphone.')
      setBusy(false)
    }
  }
  return (
    <form className="stack" noValidate onSubmit={(e) => { e.preventDefault(); void activate() }}>
      <label className="choice">
        Votre clé OpenAI
        <input type="password" autoComplete="off" autoCapitalize="none" spellCheck={false} value={key} aria-invalid={problem !== ''} aria-describedby="key-problem" onChange={(e) => { setKey(e.target.value); setProblem('') }} />
      </label>
      <a className="link" href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer">Créer une clé chez OpenAI</a>
      <label className="check">
        <input type="checkbox" checked={agreed} onChange={(e) => { setAgreed(e.target.checked); setProblem('') }} />
        <span>J’accepte que mes enregistrements soient envoyés à OpenAI.</span>
      </label>
      <p id="key-problem" role="alert" className="status">{problem}</p>
      <button type="submit" className="primary" disabled={busy}>{busy ? 'Vérification…' : 'Vérifier et activer'}</button>
    </form>
  )
}

/** Shown once, before the first sentence to say aloud. After that, a lesson never speaks of it again. */
export function CoachOffer({ app, staging }: { app: AppState; staging: Staging }) {
  const [open, setOpen] = useState(false)
  const without = <button type="button" className="secondary" onClick={app.declineCoach}>Continuer sans</button>
  if (open)
    return (
      <>
        <Title key="key">Me faire corriger</Title>
        <Facts />
        <KeyForm app={app} />
        {without}
      </>
    )
  return (
    <>
      <Stage small place={staging.place} look={staging.lead} mood="talk" />
      <Title key="offer">À vous de parler</Title>
      <p className="lead">Une IA peut vous écouter et vous montrer les mots à mieux prononcer.</p>
      <p className="muted">Il faut votre propre clé OpenAI. Vous pourrez aussi l’ajouter plus tard, dans les Réglages.</p>
      <div className="stack">
        <button type="button" className="primary" onClick={() => setOpen(true)}>Me faire corriger</button>
        {without}
      </div>
    </>
  )
}

/** Off by default. */
export function Pronunciation({ app }: { app: AppState }) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const remove = async () => {
    setBusy(true)
    setProblem('')
    try {
      await app.setVoiceKey(null)
    } catch (e) {
      console.error(e)
      setProblem('La clé n’a pas pu être effacée. Supprimez-la aussi chez OpenAI.')
    }
    setBusy(false)
  }

  return (
    <main className="page">
      <Back to="settings" />
      <Title>Correction de la prononciation</Title>
      <p>Dans les phrases à voix haute, une IA vous écoute et signale les sons à reprendre. C’est facultatif : sans elle, vous comparez toujours votre voix au modèle. La même clé sert à la conversation avec une IA, à la fin de l’épisode « Le café du coin ».</p>
      <Facts />
      {app.voiceKey ? (
        <>
          <p role="status" className="status"><b>La correction est activée.</b></p>
          <p role="alert" className="status">{problem}</p>
          <button type="button" className="secondary" disabled={busy} onClick={remove}><Icon name="trash" />Désactiver et effacer la clé</button>
        </>
      ) : (
        <KeyForm app={app} />
      )}
    </main>
  )
}
