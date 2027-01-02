import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Capacitor } from '@capacitor/core'
import { Share } from '@capacitor/share'
import { Icon } from '@libreanglais/ui'
import { useState } from 'react'
import { type AppState } from './app.ts'
import { Back, Title } from './screens.tsx'
import { plural } from './words.ts'

async function send(name: string, text: string) {
  if (Capacitor.isNativePlatform()) {
    /* The cache is enough: the learner chooses where the shared copy goes. */
    const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 })
    await Share.share({ files: [uri], dialogTitle: 'Enregistrer la sauvegarde' })
    return
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}

export function Backup({ app }: { app: AppState }) {
  const [message, setMessage] = useState('')
  const count = app.attempts.length
  return (
    <main className="page">
      <Back to={app.active ? 'settings' : 'welcome'} />
      <Title>Sauvegarde</Title>
      <p>Votre progression n’existe que sur ce téléphone. Avec une copie, vous la retrouvez si vous le perdez ou si vous en changez.</p>
      <p role="status" className="status">{message}</p>
      <h2>Créer une copie</h2>
      <p>{count ? `${plural(count, 'réponse')} à sauvegarder.` : 'Aucune réponse à sauvegarder pour l’instant.'}</p>
      <button
        type="button"
        className="primary"
        disabled={!count}
        onClick={async () => {
          try {
            await send(`libreanglais-${app.day}.json`, app.backup())
          } catch (e) {
            /* Closing the share sheet also ends here: it is not a failure. */
            if (!/cancel/i.test(String(e))) setMessage('La copie n’a pas pu être créée.')
          }
        }}
      >
        <Icon name="save" />Enregistrer un fichier
      </button>
      <h2>Reprendre une copie</h2>
      <p>Les réponses du fichier s’ajoutent à celles du téléphone. Rien n’est effacé.</p>
      <label className="secondary picker">
        <Icon name="restore" />Choisir un fichier
        <input
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const input = e.currentTarget
            const file = input.files?.[0]
            if (!file) return
            try {
              const added = await app.restore(await file.text())
              setMessage(
                added === null
                  ? 'Ce fichier n’est pas une sauvegarde de LibreAnglais. Rien n’a changé.'
                  : added
                    ? `${plural(added, 'réponse ajoutée', 'réponses ajoutées')}.`
                    : 'Toutes les réponses de ce fichier étaient déjà là.',
              )
            } catch (error) {
              console.error(error)
              setMessage('La sauvegarde n’a pas pu être reprise. Rien n’a changé.')
            }
            input.value = ''
          }}
        />
      </label>
    </main>
  )
}
