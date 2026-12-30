import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite'
import { Capacitor } from '@capacitor/core'
import type { Attempt, Profile } from '@opentrame/progress'
import { RESET, scriptsFrom } from './migrations.ts'

export const NEW_PROFILE: Profile = { followed: [], active: null, starts: {}, ratings: [], focus: {}, chapter: {}, sounds: true, updates: true, coachOffered: false }

export interface Storage {
  load: () => Promise<{ attempts: Attempt[]; profile: Profile }>
  /** Attempts are only ever added, until the learner erases everything. */
  addAttempts: (attempts: Attempt[]) => Promise<void>
  saveProfile: (profile: Profile) => Promise<void>
  /** Erases everything, and fails if something is left. */
  reset: () => Promise<void>
}

const DATABASE = 'opentrame'

async function openSqlite(): Promise<Storage> {
  const sqlite = new SQLiteConnection(CapacitorSQLite)
  /* A page reload keeps the native connection open: reuse it. */
  const consistent = (await sqlite.checkConnectionsConsistency()).result
  const known = (await sqlite.isConnection(DATABASE, false)).result
  const db = consistent && known ? await sqlite.retrieveConnection(DATABASE, false) : await sqlite.createConnection(DATABASE, false, 'no-encryption', 1, false)
  await db.open()
  const version = Number((await db.query('PRAGMA user_version;')).values?.[0]?.user_version ?? 0)
  for (const script of scriptsFrom(version)) await db.execute(script, true)

  return {
    async load() {
      const rows = (await db.query('SELECT data FROM attempt ORDER BY at;')).values ?? []
      const profile = (await db.query("SELECT value FROM setting WHERE key = 'profile';")).values?.[0]
      return {
        attempts: rows.map((r) => JSON.parse(r.data as string) as Attempt),
        profile: profile ? { ...NEW_PROFILE, ...(JSON.parse(profile.value as string) as Partial<Profile>) } : NEW_PROFILE,
      }
    },
    async addAttempts(all) {
      if (!all.length) return
      /* One transaction: an import is complete or does nothing. */
      const statement = 'INSERT OR IGNORE INTO attempt (id, course_id, at, data) VALUES (?, ?, ?, ?);'
      await db.executeSet(all.map((a) => ({ statement, values: [a.id, a.courseId, a.at, JSON.stringify(a)] })), true)
    },
    async saveProfile(p) {
      await db.run("INSERT INTO setting (key, value) VALUES ('profile', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value;", [JSON.stringify(p)])
    },
    async reset() {
      await db.execute(RESET, true)
      const left = (await db.query('SELECT (SELECT COUNT(*) FROM attempt) + (SELECT COUNT(*) FROM setting) AS n;')).values?.[0]?.n
      if (Number(left) !== 0) throw new Error(`Reset left ${left} rows`)
    },
  }
}

/** For development in a browser only. The system may empty it: never use it on a phone. */
function openBrowser(): Storage {
  const read = <T>(key: string, fallback: T) => JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback
  return {
    load: async () => ({ attempts: read<Attempt[]>('attempts', []), profile: { ...NEW_PROFILE, ...read<Partial<Profile>>('profile', {}) } }),
    addAttempts: async (all) => localStorage.setItem('attempts', JSON.stringify([...read<Attempt[]>('attempts', []), ...all])),
    saveProfile: async (p) => localStorage.setItem('profile', JSON.stringify(p)),
    reset: async () => {
      localStorage.removeItem('attempts')
      localStorage.removeItem('profile')
    },
  }
}

export const openStorage = async () => (Capacitor.isNativePlatform() ? openSqlite() : openBrowser())
