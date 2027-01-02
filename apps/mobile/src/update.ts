import { Capacitor } from '@capacitor/core'
import { useCallback, useEffect, useState } from 'react'
import app from '../package.json' with { type: 'json' }

export const VERSION = app.version
export const REPOSITORY = 'https://github.com/JoshuaMart/OpenTrame'
/** The repository will take the new name of the project. Its files then have the second address, and GitHub redirects the first. */
const ADDRESSES = [REPOSITORY, 'https://github.com/JoshuaMart/LibreAnglais']
/** The app is not in a store: nothing else says that there is a new version. */
const LATEST = 'https://api.github.com/repos/JoshuaMart/OpenTrame/releases/latest'
const PATIENCE_MS = 10_000
/** Found again at the next check if the system empties it. */
const KEY = 'update'

export interface Release {
  version: string
  /** The APK. */
  file: string
  /** What changed. */
  page: string
}
export interface Update {
  release: Release | null
  /** `current`: checked just now, and nothing is newer. */
  state: 'idle' | 'checking' | 'current' | 'failed'
  check: () => Promise<void>
}

const parts = (version: string) => /^(\d+)\.(\d+)\.(\d+)$/.exec(version)?.slice(1).map(Number)

export function isNewer(version: string, than: string): boolean {
  const [a, b] = [parts(version), parts(than)]
  if (!a || !b) return false
  const at = a.findIndex((n, i) => n !== b[i])
  return at >= 0 && a[at]! > b[at]!
}

/** Null if there is nothing that can be installed. Only a file of this project is ever offered. */
export function releaseFrom(answer: unknown): Release | null {
  const { tag_name: tag, assets } = (answer ?? {}) as { tag_name?: unknown; assets?: unknown }
  if (typeof tag !== 'string' || !parts(tag.replace(/^v/, '')) || !Array.isArray(assets)) return null
  for (const { browser_download_url: file } of assets.map((a) => (a ?? {}) as { browser_download_url?: unknown })) {
    if (typeof file !== 'string' || !file.endsWith('.apk')) continue
    const address = ADDRESSES.find((a) => file.startsWith(`${a}/releases/download/${tag}/`))
    if (address) return { version: tag.replace(/^v/, ''), file, page: `${address}/releases/tag/${tag}` }
  }
  return null
}

interface Saved { day: string; release: Release | null }
const saved = (): Saved | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
  } catch {
    return null
  }
}

/** An iPhone gets its updates from the store. */
const possible = Capacitor.getPlatform() !== 'ios'

/** Once a day while `on`, and when the learner asks. A failure is only shown to someone who asked. */
export function useUpdate(on: boolean, day: string): Update | null {
  const [release, setRelease] = useState(() => saved()?.release ?? null)
  const [state, setState] = useState<Update['state']>('idle')

  const ask = useCallback(async () => {
    const answer = await fetch(LATEST, { cache: 'no-store', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(PATIENCE_MS) })
    if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`)
    const found = releaseFrom(await answer.json())
    localStorage.setItem(KEY, JSON.stringify({ day, release: found } satisfies Saved))
    setRelease(found)
    return found
  }, [day])

  useEffect(() => {
    if (possible && on && saved()?.day !== day) ask().catch(() => undefined)
  }, [on, day, ask])

  const check = useCallback(async () => {
    setState('checking')
    try {
      const found = await ask()
      setState(found && isNewer(found.version, VERSION) ? 'idle' : 'current')
    } catch {
      setState('failed')
    }
  }, [ask])

  /* A release found before is no longer one once it is installed. */
  return possible ? { release: release && isNewer(release.version, VERSION) ? release : null, state, check } : null
}
