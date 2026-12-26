import { Icon } from '@opentrame/ui'
import { useState } from 'react'
import type { AppState } from './app.ts'
import { checkKey, CoachProblem } from './coach.ts'
import { Back, Title } from './screens.tsx'

/** Off by default. What leaves the phone is said before the key is asked. */
export function Pronunciation({ app }: { app: AppState }) {
  const [key, setKey] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const on = Boolean(app.voiceKey)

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
      setKey('')
      setAgreed(false)
    } catch (e) {
      setProblem(e instanceof CoachProblem ? e.message : 'La clé n’a pas pu être enregistrée sur ce téléphone.')
    }
    setBusy(false)
  }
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
      <p>Dans les phrases à voix haute, une IA vous écoute et signale les sons à reprendre. C’est facultatif : sans elle, vous comparez toujours votre voix au modèle.</p>

      <h2>Ce qui part du téléphone</h2>
      <ul className="facts">
        <li>À chaque phrase, votre enregistrement et la phrase à dire vont directement à OpenAI.</li>
        <li>OpenAI peut les garder jusqu’à 30 jours. Par défaut, il ne s’en sert pas pour entraîner ses modèles. <a href="https://developers.openai.com/api/docs/guides/your-data" target="_blank" rel="noreferrer">Ses règles</a></li>
        <li>OpenTrame ne reçoit rien. Votre clé reste chiffrée sur ce téléphone, et n’entre pas dans vos sauvegardes.</li>
      </ul>

      <h2>Ce que ça coûte</h2>
      <p>Environ 0,3 centime de dollar par phrase, payé à OpenAI. Fixez une limite de dépense sur votre compte.</p>

      {on ? (
        <>
          <p role="status" className="status"><b>La correction est activée.</b></p>
          <p id="key-problem" role="alert" className="status">{problem}</p>
          <button type="button" className="secondary" disabled={busy} onClick={remove}><Icon name="trash" />Désactiver et effacer la clé</button>
        </>
      ) : (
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
      )}
    </main>
  )
}
