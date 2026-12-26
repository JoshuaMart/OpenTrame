import { courseSchema, LEVELS, parseFile } from '../../packages/schema/src/index.ts'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const file = join(import.meta.dirname, '../../content/courses/english-fr/course.yaml')

/** The page is made from the course itself: nothing to copy, nothing to forget. */
export default {
  watch: [file],
  load() {
    const { data: course, issues } = parseFile(file, readFileSync(file, 'utf8'), courseSchema)
    if (!course) throw new Error(issues.map((i) => `${i.file}:${i.line ?? 1} ${i.message}`).join('\n'))
    return {
      total: course.skills.length,
      ready: course.skills.filter((s) => s.lessons.length).length,
      levels: LEVELS.map((level) => ({
        level,
        themes: course.themes
          .map((t) => ({ title: t.title, skills: course.skills.filter((s) => s.theme === t.id && s.level === level).map((s) => ({ title: s.title, ready: s.lessons.length > 0 })) }))
          .filter((t) => t.skills.length),
      })),
    }
  },
}
