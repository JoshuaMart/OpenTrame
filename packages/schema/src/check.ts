import { checkAssessment, type Assessment } from './assessment.ts'
import { courseSchema, isAssessable, isExercise, isScored, lessonSchema, type Course, type Lesson, type Level } from './course.ts'
import { parseFile, type Issue, type ParsedFile } from './parse.ts'

export interface SourceFile {
  /** Path inside the course folder, such as `lessons/since-or-for.yaml`. */
  path: string
  source: string
}

export interface CheckedCourse {
  course: Course | null
  lessons: { path: string; lesson: Lesson; issue: ParsedFile<Lesson>['issue'] }[]
  /** One file of questions for each level that can be checked. */
  assessments: Assessment[]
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

/** The course as learners see it: planned skills and empty themes are left out. */
export function published(course: Course): Course {
  const skills = course.skills.filter((s) => s.lessons.length)
  const themes = course.themes.filter((t) => skills.some((s) => s.theme === t.id))
  return { ...course, skills, themes, ...(course.groups && { groups: course.groups.filter((g) => themes.some((t) => t.group === g.id)) }) }
}

/** Skills still without a lesson, by level: the app says what a level is missing. */
export function planned(course: Course): Partial<Record<Level, number>> {
  const counts: Partial<Record<Level, number>> = {}
  for (const { level, lessons } of course.skills) if (level && !lessons.length) counts[level] = (counts[level] ?? 0) + 1
  return counts
}

const QUESTIONS = /^questions\/[^/]+\.yaml$/

/** Checks everything that does not depend on a subject. */
export function checkCourse(folder: string, files: readonly SourceFile[]): CheckedCourse {
  const issues: Issue[] = []
  const at = (path: string) => `${folder}/${path}`
  const main = files.find((f) => f.path === 'course.yaml')
  if (!main) return { course: null, lessons: [], assessments: [], issues: [{ level: 'error', file: at('course.yaml'), message: 'ce fichier manque' }] }

  const parsed = parseFile(at(main.path), main.source, courseSchema)
  issues.push(...parsed.issues)
  const course = parsed.data
  if (course) {
    if (course.id !== folder.split('/').at(-1)) issues.push(parsed.issue(['id'], 'l’identifiant doit être le nom du dossier'))
    if (course.formerly.includes(course.id)) issues.push(parsed.issue(['formerly'], 'un cours ne peut pas se remplacer lui-même'))
    course.themes.forEach((t, i) => {
      if (course.themes.findIndex((other) => other.id === t.id) !== i) issues.push(parsed.issue(['themes', i, 'id'], 'cet identifiant existe déjà'))
      if (!course.skills.some((s) => s.theme === t.id)) issues.push(parsed.issue(['themes', i], 'aucune notion dans ce thème', 'warning'))
      if (t.group && !course.groups?.some((g) => g.id === t.group)) issues.push(parsed.issue(['themes', i, 'group'], `le groupe ${t.group} n’existe pas`))
    })
    course.groups?.forEach((g, i, all) => {
      if (all.findIndex((other) => other.id === g.id) !== i) issues.push(parsed.issue(['groups', i, 'id'], 'cet identifiant existe déjà'))
      if (!course.themes.some((t) => t.group === g.id)) issues.push(parsed.issue(['groups', i], 'aucun thème dans ce groupe'))
    })
    const stages = course.stages?.map((s) => s.id)
    stages?.forEach((id, i) => {
      if (stages.indexOf(id) !== i) issues.push(parsed.issue(['stages', i, 'id'], 'cet identifiant existe déjà'))
      if (!course.skills.some((s) => s.stage === id)) issues.push(parsed.issue(['stages', i], 'aucune notion dans cette étape'))
      if (i > 0 && course.stages![i - 1]!.beyond && !course.stages![i]!.beyond) issues.push(parsed.issue(['stages', i], 'une étape avec beyond vient après toutes les autres'))
    })
    const all = course.skills.flatMap((s) => [...s.lessons, ...s.practice])
    let before = 0
    course.skills.forEach((s, i) => {
      if (course.skills.findIndex((other) => other.id === s.id) !== i) issues.push(parsed.issue(['skills', i, 'id'], 'cet identifiant existe déjà'))
      if (!course.themes.some((t) => t.id === s.theme)) issues.push(parsed.issue(['skills', i, 'theme'], `le thème ${s.theme} n’existe pas`))
      if (stages) {
        if (s.level) issues.push(parsed.issue(['skills', i, 'level'], 'un cours avec stages n’a pas de level'))
        if (!s.stage) issues.push(parsed.issue(['skills', i], 'il manque stage, l’étape de cette notion'))
        else if (!stages.includes(s.stage)) issues.push(parsed.issue(['skills', i, 'stage'], `l’étape ${s.stage} n’existe pas`))
        else if (stages.indexOf(s.stage) < stages.indexOf(course.skills[i - 1]?.stage ?? '')) issues.push(parsed.issue(['skills', i, 'stage'], 'une étape précédente revient : ranger les notions par étape'))
      } else if (s.stage) issues.push(parsed.issue(['skills', i, 'stage'], 'le cours n’a pas de stages'))
      /* An earlier skill only: so there is no loop, and the course can be followed in order. */
      s.requires.forEach((r, j) => {
        const other = course.skills.findIndex((o) => o.id === r)
        const where = ['skills', i, 'requires', j]
        if (other < 0) issues.push(parsed.issue(where, `la notion ${r} n’existe pas`))
        else if (other >= i) issues.push(parsed.issue(where, `la notion ${r} doit être placée avant`))
        else if (s.level && (course.skills[other]!.level ?? 'A1') > s.level) issues.push(parsed.issue(where, `la notion ${r} est d’un niveau plus élevé`))
      })
      for (const list of ['lessons', 'practice'] as const) {
        s[list].forEach((l, j) => {
          const where = ['skills', i, list, j]
          if (!files.some((f) => f.path === `lessons/${l}.yaml`)) issues.push(parsed.issue(where, `le fichier lessons/${l}.yaml n’existe pas`))
          if (all.indexOf(l) !== before + j) issues.push(parsed.issue(where, `la leçon ${l} est déjà dans une notion`))
        })
        before += s[list].length
      }
      if (s.practice.length && !s.lessons.length) issues.push(parsed.issue(['skills', i, 'practice'], 'une notion sans leçon n’est jamais révisée : écrire d’abord sa leçon'))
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
    if (file === main || QUESTIONS.test(file.path)) continue
    if (!/^lessons\/[^/]+\.yaml$/.test(file.path)) {
      issues.push({ level: 'error', file: at(file.path), message: 'fichier inattendu : une leçon va dans lessons/, les questions d’un niveau dans questions/, et les deux finissent par .yaml' })
      continue
    }
    const { data: lesson, issues: found, issue } = parseFile(at(file.path), file.source, lessonSchema)
    issues.push(...found)
    if (!lesson) continue
    lessons.push({ path: at(file.path), lesson, issue })
    if (`lessons/${lesson.id}.yaml` !== file.path) issues.push(issue(['id'], 'l’identifiant doit être le nom du fichier'))
    if (course && !course.skills.some((s) => [...s.lessons, ...s.practice].includes(lesson.id))) issues.push(issue(['id'], 'aucune notion de course.yaml ne contient cette leçon'))
    lesson.steps.forEach((s, i) => {
      if (lesson.steps.findIndex((other) => other.id === s.id) !== i) issues.push(issue(['steps', i, 'id'], 'cet identifiant existe déjà dans la leçon'))
    })
    /* In a review, nobody reads an explanation first. */
    if (course?.skills.some((s) => s.practice.includes(lesson.id)))
      lesson.steps.forEach((s, i) => !isScored(s) && issues.push(issue(['steps', i], 'une leçon de practice n’a que des exercices notés')))
    if (!lesson.steps.some(isExercise)) issues.push(issue(['steps'], 'cette leçon n’a pas d’exercice', 'warning'))
  }

  /* With a broken lesson, these counts would be wrong. */
  if (course && lessons.length === files.filter((f) => f !== main && !QUESTIONS.test(f.path)).length)
    course.skills.forEach((s, i) => {
      const own = lessons.filter((l) => s.lessons.includes(l.lesson.id))
      const steps = own.flatMap((l) => l.lesson.steps)
      const exercises = steps.filter(isAssessable).length
      /* A sound is asked by ear only: it is never assessed. */
      if (own.length && exercises < MIN_EXERCISES && !steps.some((s) => s.type === 'sounds'))
        issues.push(parsed.issue(['skills', i], `il faut ${MIN_EXERCISES} exercices pour évaluer cette notion, il y en a ${exercises}`, 'warning'))
    })

  const assessments: Assessment[] = []
  for (const file of files.filter((f) => course && QUESTIONS.test(f.path))) {
    const { data, issues: found } = checkAssessment(at(file.path), file.source, course!, lessons.map((l) => l.lesson))
    issues.push(...found)
    if (!data) continue
    assessments.push(data)
    if (`questions/${data.level.toLowerCase()}.yaml` !== file.path) issues.push({ level: 'error', file: at(file.path), place: 'level', message: 'le nom du fichier doit être le niveau' })
  }
  return { course, lessons, assessments, issues }
}
