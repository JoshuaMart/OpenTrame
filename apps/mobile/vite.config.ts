import { checkCourse, planned, problemsSchema, published } from '@opentrame/schema'
import react from '@vitejs/plugin-react'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

const root = join(import.meta.dirname, '../../content/courses')
const ID = 'virtual:courses'

/** French spaces around these marks must not end or start a line. The courses keep ordinary spaces, easier to type. */
const glue = (text: string) => text.replace(/ (?=[?!:;»])|(?<=\d) (?=£)/g, '\u00a0').replace(/« /g, '«\u00a0')

/** Turns the YAML courses into data at build time. An invalid course stops the build. */
function courses(): Plugin {
  return {
    name: 'courses',
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    load(id) {
      if (id !== `\0${ID}`) return
      const all = readdirSync(root, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map(({ name }) => {
          const folder = join(root, name)
          const files = (readdirSync(folder, { recursive: true }) as string[])
            .filter((f) => f.endsWith('.yaml'))
            .sort()
            .map((path) => ({ path, source: readFileSync(join(folder, path), 'utf8') }))
          for (const f of files) this.addWatchFile(join(folder, f.path))
          const { course, lessons, issues } = checkCourse(name, files)
          const errors = issues.filter((i) => i.level === 'error')
          if (errors.length || !course) this.error(errors.map((e) => `${e.file}:${e.line ?? 1} ${e.place ?? ''} ${e.message}`).join('\n'))
          const bank = join(root, '../problems', `${name}.json`)
          if (existsSync(bank)) this.addWatchFile(bank)
          const problems = existsSync(bank) ? problemsSchema.parse(JSON.parse(readFileSync(bank, 'utf8'))) : []
          return { course: published(course), lessons: lessons.map((l) => l.lesson), planned: planned(course), problems }
        })
      return `export default ${JSON.stringify(all, (_, v: unknown) => (typeof v === 'string' ? glue(v) : v))}`
    },
  }
}

export default defineConfig({ plugins: [react(), courses()] })
