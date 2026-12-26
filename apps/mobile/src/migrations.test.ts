import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { MIGRATIONS, RESET, scriptsFrom } from './migrations.ts'

/** Same as the plugin on Android: cut at `;` + line break, then run only the first statement of each piece. */
const execute = (db: DatabaseSync, script: string) => script.split(';\n').forEach((piece) => db.prepare(piece).run())
const version = (db: DatabaseSync) => Number(db.prepare('PRAGMA user_version').get()!.user_version)
const open = (db: DatabaseSync) => scriptsFrom(version(db)).forEach((script) => execute(db, script))

test('the version is stored, so a second launch creates nothing', () => {
  const db = new DatabaseSync(':memory:')
  open(db)
  assert.equal(version(db), MIGRATIONS.length)
  assert.deepEqual(scriptsFrom(version(db)), [])
  open(db)
})

test('a database left without its version is repaired and keeps its data', () => {
  const db = new DatabaseSync(':memory:')
  db.exec('CREATE TABLE attempt (id TEXT PRIMARY KEY NOT NULL, course_id TEXT NOT NULL, at TEXT NOT NULL, data TEXT NOT NULL); CREATE TABLE setting (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);')
  db.prepare("INSERT INTO setting VALUES ('profile', '{}')").run()
  open(db)
  assert.equal(version(db), MIGRATIONS.length)
  assert.equal(db.prepare('SELECT value FROM setting').get()!.value, '{}')
})

test('erasing empties every table and keeps the version, so the app starts again as new', () => {
  const db = new DatabaseSync(':memory:')
  open(db)
  db.prepare("INSERT INTO attempt VALUES ('a', 'c', '2026-12-26', '{}')").run()
  db.prepare("INSERT INTO setting VALUES ('profile', '{}')").run()
  execute(db, RESET)
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((t) => String(t.name))
  assert.deepEqual(tables.toSorted(), ['attempt', 'setting'], 'a new table must be erased too')
  for (const t of tables) assert.equal(db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get()!.n, 0)
  assert.equal(version(db), MIGRATIONS.length)
})
