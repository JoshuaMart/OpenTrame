import { chessFacts } from '@opentrame/chess'
import { isExercise } from '@opentrame/schema'
import { readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { checkAll, readCourse } from './check.ts'
import { startEngine } from './engine.ts'

/* node main.ts [--facts <lesson-id>] */
const root = resolve(import.meta.dirname, '../../..')
const factsAt = process.argv.indexOf('--facts')
const factsFor = factsAt > 0 ? process.argv[factsAt + 1] : undefined
if (factsAt > 0 && !factsFor) {
  console.error('Indiquer la leçon : pnpm run courses:facts mat-du-couloir')
  process.exit(2)
}

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`
const engine = startEngine()
let errors = 0
let shown = false
try {
  const folders = (await readdir(join(root, 'content/courses'), { withFileTypes: true })).filter((e) => e.isDirectory())
  for (const { name } of folders) {
    const path = `content/courses/${name}`
    const { course, lessons, assessments, issues } = await checkAll(path, await readCourse(join(root, path)), engine.analyse)

    if (factsFor) {
      const lesson = lessons.find((l) => l.lesson.id === factsFor)?.lesson
      for (const step of lesson?.steps ?? []) {
        if (step.type !== 'chess-line') continue
        shown = true
        console.log(`\n${step.id} : ${step.prompt}\n${(await chessFacts(step, engine.analyse)).join('\n')}`)
      }
      continue
    }

    const own = issues.filter((i) => i.level === 'error').length
    errors += own
    const extra = new Set(course?.skills.flatMap((s) => s.practice))
    const taught = lessons.filter((l) => !extra.has(l.lesson.id))
    const count = (list: typeof lessons) => list.flatMap((l) => l.lesson.steps).filter(isExercise).length
    const exercises = count(taught)
    const unread = taught.filter((l) => !l.lesson.reviewers.length).length
    console.log(`\n${own ? '✕' : '✓'} ${course?.title ?? name} : ${plural(taught.length, 'leçon')}, ${plural(exercises, 'exercice')}, ${plural(unread, 'leçon')} non relue${unread > 1 ? 's' : ''}`)
    if (extra.size) console.log(`  et ${plural(count(lessons) - exercises, 'exercice')} d’entraînement, pour les révisions`)
    for (const a of assessments) console.log(`  ${plural(a.questions.length, 'question')} pour l’évaluation ${a.level}${a.reviewers.length ? '' : ', non relues'}`)
    const planned = course?.skills.filter((s) => !s.lessons.length).length ?? 0
    if (planned) console.log(`  ${plural(planned, 'notion')} sans leçon pour l’instant, sur ${course!.skills.length}`)
    for (const i of issues) {
      console.log(`  ${i.level === 'error' ? 'Erreur' : 'À noter'}  ${i.file}${i.line ? `:${i.line}` : ''}`)
      console.log(`          ${i.place ? `${i.place} : ` : ''}${i.message}`)
    }
  }
  if (factsFor && !shown) {
    console.error(`Aucun exercice d’échecs dans une leçon « ${factsFor} ».`)
    errors++
  }
} finally {
  engine.stop()
}
if (!factsFor) console.log(errors ? `\n${plural(errors, 'erreur')} à corriger.` : '\nAucune erreur. Les explications restent à faire relire.')
process.exitCode = errors ? 1 : 0
