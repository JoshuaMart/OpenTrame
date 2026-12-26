import { isScalar, LineCounter, parseDocument, visit, type Document } from 'yaml'
import type { z } from 'zod'

export type Path = readonly PropertyKey[]
export interface Issue {
  level: 'error' | 'warning'
  file: string
  line?: number
  /** Where in the file, in words: « étape lyon-2019, options 2 ». */
  place?: string
  message: string
}

export interface ParsedFile<T> {
  data: T | null
  issues: Issue[]
  /** Builds an issue at the line of `path`. */
  issue: (path: Path, message: string, level?: Issue['level']) => Issue
}

const COLON = 'ce texte contient deux-points. L’écrire entre guillemets, ou à la ligne après >-'

function lineOf(doc: Document, lines: LineCounter, path: Path): number | undefined {
  for (let end = path.length; end >= 0; end--) {
    const node = doc.getIn(path.slice(0, end), true) as { range?: [number, number, number] } | undefined
    if (node?.range) return lines.linePos(node.range[0]).line
  }
  return undefined
}

function placeOf(raw: unknown, path: Path): string {
  const parts: string[] = []
  let value = raw
  for (const key of path) {
    value = (value as Record<PropertyKey, unknown> | undefined)?.[key]
    if (typeof key !== 'number') parts.push(String(key))
    else {
      const name = (value as { id?: unknown } | undefined)?.id
      parts.push(typeof name === 'string' ? name : String(key + 1))
    }
  }
  return parts.join(' › ')
}

/** Reads a YAML file and checks its shape. Never throws on a bad file. */
export function parseFile<S extends z.ZodType>(file: string, source: string, schema: S): ParsedFile<z.output<S>> {
  const lines = new LineCounter()
  /* failsafe: `no` stays a word and `2019` stays text, so authors do not need quotes. */
  const doc = parseDocument(source, { schema: 'failsafe', lineCounter: lines, prettyErrors: false })
  const issues: Issue[] = doc.errors.map((e) => ({
    level: 'error',
    file,
    line: lines.linePos(e.pos[0]).line,
    message:
      e.code === 'BLOCK_AS_IMPLICIT_KEY'
        ? COLON
        : e.code === 'DUPLICATE_KEY'
          ? 'cette clé est écrite deux fois'
          : `le fichier est mal formé (${e.message})`,
  }))
  /* YAML drops what follows « # » without a word: a sentence would be cut in silence. */
  visit(doc, {
    Scalar(_, node) {
      if (isScalar(node) && node.comment && node.type === 'PLAIN')
        issues.push({
          level: 'error',
          file,
          line: lines.linePos(node.range![0]).line,
          message: 'le texte est coupé au signe #. L’écrire entre guillemets, ou placer le commentaire sur sa propre ligne',
        })
    },
  })
  const raw: unknown = doc.errors.length ? null : doc.toJS()
  const issue: ParsedFile<never>['issue'] = (path, message, level = 'error') => {
    const line = lineOf(doc, lines, path)
    const place = placeOf(raw, path)
    return { level, file, message, ...(line && { line }), ...(place && { place }) }
  }
  if (issues.length) return { data: null, issues, issue }

  const result = schema.safeParse(raw)
  if (result.success) return { data: result.data, issues, issue }
  for (const e of result.error.issues) {
    if (e.code === 'unrecognized_keys')
      for (const key of e.keys) issues.push(issue([...e.path, key], 'clé inconnue. Vérifier l’orthographe'))
    else if (e.code === 'invalid_type' && e.input === undefined && !hasPath(raw, e.path))
      issues.push(issue(e.path, 'cette clé est obligatoire'))
    else issues.push(issue(e.path, e.message))
  }
  return { data: null, issues, issue }
}

function hasPath(raw: unknown, path: Path): boolean {
  let value = raw
  for (const key of path) {
    if (typeof value !== 'object' || value === null || !(key in value)) return false
    value = (value as Record<PropertyKey, unknown>)[key]
  }
  return true
}
