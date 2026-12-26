import { courseSchema, isExercise, lessonSchema, type Course, type Lesson } from './course.ts'
import { parseFile, type Issue, type ParsedFile } from './parse.ts'

export interface SourceFile {
  /** Path inside the course folder, such as `lessons/since-or-for.yaml`. */
  path: string
  source: string
}

export interface CheckedCourse {
  course: Course | null
  lessons: { path: string; lesson: Lesson; issue: ParsedFile<Lesson>['issue'] }[]
  issues: Issue[]
}

/** A skill can be assessed at the first launch with two different exercises. */
export const MIN_EXERCISES = 2

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/** Checks everything that does not depend on a subject. */
export function checkCourse(folder: string, files: readonly SourceFile[]): CheckedCourse {
  const issues: Issue[] = []
  const at = (path: string) => `${folder}/${path}`
  const main = files.find((f) => f.path === 'course.yaml')
  if (!main) return { course: null, lessons: [], issues: [{ level: 'error', file: at('course.yaml'), message: 'ce fichier manque' }] }

  const parsed = parseFile(at(main.path), main.source, courseSchema)
  issues.push(...parsed.issues)
  const course = parsed.data
  if (course) {
    if (course.id !== folder.split('/').at(-1)) issues.push(parsed.issue(['id'], 'l’identifiant doit être le nom du dossier'))
    const all = course.skills.flatMap((s) => s.lessons)
    let before = 0
    course.skills.forEach((s, i) => {
      if (course.skills.findIndex((other) => other.id === s.id) !== i) issues.push(parsed.issue(['skills', i, 'id'], 'cet identifiant existe déjà'))
      s.lessons.forEach((l, j) => {
        const where = ['skills', i, 'lessons', j]
        if (!files.some((f) => f.path === `lessons/${l}.yaml`)) issues.push(parsed.issue(where, `le fichier lessons/${l}.yaml n’existe pas`))
        if (all.indexOf(l) !== before + j) issues.push(parsed.issue(where, `la leçon ${l} est déjà dans une notion`))
      })
      before += s.lessons.length
    })
    const c = course.colors
    const pairs = [
      ['text', c.text, c.background, 4.5, 'le fond'],
      ['line', c.line, c.background, 3, 'le fond'],
      ['lineOnWhite', c.lineOnWhite, '#ffffff', 3, 'le blanc'],
    ] as const
    for (const [key, a, b, min, on] of pairs) {
      const ratio = contrast(a, b)
      if (ratio < min)
        issues.push(parsed.issue(['colors', key], `contraste trop faible sur ${on} : ${(Math.floor(ratio * 10) / 10).toLocaleString('fr')}, il faut ${min.toLocaleString('fr')}`))
    }
  }

  const lessons: CheckedCourse['lessons'] = []
  for (const file of files) {
    if (file === main) continue
    if (!/^lessons\/[^/]+\.yaml$/.test(file.path)) {
      issues.push({ level: 'error', file: at(file.path), message: 'fichier inattendu : une leçon va dans lessons/ et finit par .yaml' })
      continue
    }
    const { data: lesson, issues: found, issue } = parseFile(at(file.path), file.source, lessonSchema)
    issues.push(...found)
    if (!lesson) continue
    lessons.push({ path: at(file.path), lesson, issue })
    if (`lessons/${lesson.id}.yaml` !== file.path) issues.push(issue(['id'], 'l’identifiant doit être le nom du fichier'))
    if (course && !course.skills.some((s) => s.lessons.includes(lesson.id))) issues.push(issue(['id'], 'aucune notion de course.yaml ne contient cette leçon'))
    lesson.steps.forEach((s, i) => {
      if (lesson.steps.findIndex((other) => other.id === s.id) !== i) issues.push(issue(['steps', i, 'id'], 'cet identifiant existe déjà dans la leçon'))
    })
    if (!lesson.steps.some(isExercise)) issues.push(issue(['steps'], 'cette leçon n’a pas d’exercice', 'warning'))
  }

  /* With a broken lesson, these counts would be wrong. */
  if (course && lessons.length === files.length - 1)
    course.skills.forEach((s, i) => {
      const own = lessons.filter((l) => s.lessons.includes(l.lesson.id))
      const exercises = own.flatMap((l) => l.lesson.steps).filter(isExercise).length
      if (!own.length) issues.push(parsed.issue(['skills', i], 'aucune leçon pour cette notion', 'warning'))
      else if (exercises < MIN_EXERCISES)
        issues.push(parsed.issue(['skills', i], `il faut ${MIN_EXERCISES} exercices pour évaluer cette notion, il y en a ${exercises}`, 'warning'))
    })
  return { course, lessons, issues }
}
