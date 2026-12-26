/** Statements of each version. Add a new entry to change the tables. Never edit one that was released. */
export const MIGRATIONS: readonly (readonly string[])[] = [
  [
    /* IF NOT EXISTS: the first trial build created the tables without storing the version. */
    'CREATE TABLE IF NOT EXISTS attempt (id TEXT PRIMARY KEY NOT NULL, course_id TEXT NOT NULL, at TEXT NOT NULL, data TEXT NOT NULL)',
    'CREATE TABLE IF NOT EXISTS setting (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)',
  ],
]

/**
 * Scripts that bring a database from `version` to the latest one, one per version.
 * One statement per line: the plugin cuts at `;` + line break, and Android silently
 * runs only the first statement of each piece.
 */
const script = (statements: readonly string[]) => statements.map((s) => `${s};`).join('\n')
export const scriptsFrom = (version: number): string[] =>
  MIGRATIONS.slice(version).map((statements, i) => script([...statements, `PRAGMA user_version = ${version + i + 1}`]))

/** Only when the learner asks for it. The tables and their version stay. */
export const RESET = script(['DELETE FROM attempt', 'DELETE FROM setting'])
