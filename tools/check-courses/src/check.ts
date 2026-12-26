import { checkChess, type Analyse } from '@opentrame/chess'
import { checkCourse, type CheckedCourse, type SourceFile } from '@opentrame/schema'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'

export async function readCourse(folder: string): Promise<SourceFile[]> {
  const entries = await readdir(folder, { recursive: true, withFileTypes: true })
  const files = await Promise.all(
    entries
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map(async (e) => {
        const path = join(e.parentPath, e.name)
        return { path: relative(folder, path), source: await readFile(path, 'utf8') }
      }),
  )
  return files.sort((a, b) => a.path.localeCompare(b.path))
}

/** Shared checks, then the checks of each subject. */
export async function checkAll(name: string, files: SourceFile[], analyse: Analyse): Promise<CheckedCourse> {
  const checked = checkCourse(name, files)
  for (const { lesson, issue } of checked.lessons) checked.issues.push(...(await checkChess(lesson, issue, analyse)))
  return checked
}
