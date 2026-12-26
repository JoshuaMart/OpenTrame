import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite'
import { Capacitor } from '@capacitor/core'
import type { Attempt, Profile } from '@opentrame/progress'

export const NEW_PROFILE: Profile = { followed: [], active: null, starts: {}, ratings: [], focus: {} }

export interface Storage {
  load: () => Promise<{ attempts: Attempt[]; profile: Profile }>
  /** Attempts are only ever added. */
  addAttempts: (attempts: Attempt[]) => Promise<void>
  saveProfile: (profile: Profile) => Promise<void>
}

const DATABASE = 'opentrame'
/** Add a new entry to change the tables. Never edit one that was released. */
const MIGRATIONS = [
  `CREATE TABLE attempt (id TEXT PRIMARY KEY NOT NULL, course_id TEXT NOT NULL, at TEXT NOT NULL, data TEXT NOT NULL);
   CREATE TABLE setting (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);`,
]

async function openSqlite(): Promise<Storage> {
  const sqlite = new SQLiteConnection(CapacitorSQLite)
  /* A page reload keeps the native connection open: reuse it. */
  const consistent = (await sqlite.checkConnectionsConsistency()).result
  const known = (await sqlite.isConnection(DATABASE, false)).result
  const db = consistent && known ? await sqlite.retrieveConnection(DATABASE, false) : await sqlite.createConnection(DATABASE, false, 'no-encryption', 1, false)
  await db.open()
  const version = Number((await db.query('PRAGMA user_version;')).values?.[0]?.user_version ?? 0)
  for (let v = version; v < MIGRATIONS.length; v++) await db.execute(`${MIGRATIONS[v]} PRAGMA user_version = ${v + 1};`, true)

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
  }
}

/** For development in a browser only. The system may empty it: never use it on a phone. */
function openBrowser(): Storage {
  const read = <T>(key: string, fallback: T) => JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback
  return {
    load: async () => ({ attempts: read<Attempt[]>('attempts', []), profile: { ...NEW_PROFILE, ...read<Partial<Profile>>('profile', {}) } }),
    addAttempts: async (all) => localStorage.setItem('attempts', JSON.stringify([...read<Attempt[]>('attempts', []), ...all])),
    saveProfile: async (p) => localStorage.setItem('profile', JSON.stringify(p)),
  }
}

export const openStorage = async () => (Capacitor.isNativePlatform() ? openSqlite() : openBrowser())
