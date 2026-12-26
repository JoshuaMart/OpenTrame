import { Capacitor, registerPlugin } from '@capacitor/core'

/** The learner's key. Never in the database, the backup file, the address or the logs. */
interface Secret {
  get: () => Promise<{ value: string | null }>
  set: (secret: { value: string }) => Promise<void>
  clear: () => Promise<void>
}

const KEY = 'secret'
/** For development only: the browser forgets it when the tab closes. */
const browser: Secret = {
  get: async () => ({ value: sessionStorage.getItem(KEY) }),
  set: async ({ value }) => sessionStorage.setItem(KEY, value),
  clear: async () => sessionStorage.removeItem(KEY),
}

export const secret: Secret = Capacitor.isNativePlatform() ? registerPlugin<Secret>('Secret') : browser
