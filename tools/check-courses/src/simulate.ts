import { courseProgress, dayFromNumber, dayNumber, isRepeated, nextSession, type Attempt, type CourseContent } from '@libreanglais/progress'
import { checkCourse, isExercise, published, type Step } from '@libreanglais/schema'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { readCourse } from './read.ts'

/*
 * A learner who does not exist, to see what the choice of the sessions gives over months: how late the reviews are, how long the sessions are.
 * The rates are supposed. Compare two rules with it, never announce its numbers as results.
 * node simulate.ts [--course english-fr] [--days 180] [--sessions 2] [--seeds 3] [--first 0.75] [--again 0.92]
 */
const { values } = parseArgs({
  options: {
    course: { type: 'string', default: 'english-fr' },
    days: { type: 'string', default: '180' },
    sessions: { type: 'string', default: '2' },
    seeds: { type: 'string', default: '3' },
    first: { type: 'string', default: '0.75' },
    again: { type: 'string', default: '0.92' },
  },
})
const [days, perDay, seeds, first, again] = [values.days, values.sessions, values.seeds, values.first, values.again].map(Number) as [number, number, number, number, number]
const START = dayNumber('2027-01-01')

const path = `content/courses/${values.course}`
const checked = checkCourse(path, await readCourse(join(resolve(import.meta.dirname, '../../..'), path)))
if (!checked.course) throw new Error(`Cours illisible : ${path}`)
/* As in the app: with a skill that has no lesson, the last review would never end. */
const course = published(checked.course)
const content: CourseContent = { course, lessons: checked.lessons.map((l) => l.lesson) }
const stepOf = new Map<string, Step>(content.lessons.flatMap((l) => l.steps.map((s) => [`${l.id}/${s.id}`, s] as const)))

/** The same draws for the same seed (mulberry32). */
function randomOf(seed: number) {
  let t = seed
  return () => {
    t = (t + 0x6d2b79f5) | 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4_294_967_296
  }
}

function simulate(seed: number) {
  const random = randomOf(seed)
  const met = new Set<string>()
  let attempts: Attempt[] = []
  const right = (id: string) => {
    const known = met.has(id)
    met.add(id)
    return random() < (known ? again : first)
  }
  const waiting: number[] = []
  const late: number[] = []
  const lengths: number[] = []
  const reviewed: number[] = []
  const times: number[] = []
  let [lessonsDone, alone, lastLesson] = [0, 0, 0]
  const repeated = isRepeated(content)
  for (let d = 0; d < days; d++) {
    const today = dayFromNumber(START + d)
    for (let s = 0; s < perDay; s++) {
      const before = performance.now()
      const parts = nextSession(content, attempts, today)
      times.push(performance.now() - before)
      if (s === 0) {
        const due = [...courseProgress(content, attempts).values()].flatMap((p) => (p.due && p.due <= today ? [START + d - dayNumber(p.due)] : []))
        waiting.push(due.length)
        late.push(Math.max(0, ...due))
      }
      let [n, questions, reviews] = [0, 0, 0]
      const added: Attempt[] = []
      for (const part of parts)
        for (const { lessonId, stepId, words } of part.steps) {
          const id = `${lessonId}/${stepId}`
          const step = stepOf.get(id)!
          if (!isExercise(step)) continue
          const save = (a: Pick<Attempt, 'answer' | 'correct'> & Partial<Attempt>) =>
            added.push({ id: `${d}-${s}-${n}`, courseId: course.id, skillId: part.skillId, lessonId, stepId, assisted: step.type === 'speaking', retry: false, source: part.type, at: new Date((START + d) * 86_400_000 + (9 + s) * 3_600_000 + n++ * 10_000).toISOString(), ...a })
          const size = step.type === 'words' ? (words ?? step.words).length : 1
          questions += size
          if (part.type === 'review') reviews += size
          if (step.type === 'words') {
            const asked = words ?? step.words.map((w) => w.text)
            const missed = asked.filter((w) => !right(`${id}/${w}`))
            missed.forEach((w, i) => save({ answer: `${w} → ?`, correct: false, retry: i > 0, words: asked }))
            save({ answer: `${missed.at(-1) ?? asked.at(-1)} → ok`, correct: true, retry: missed.length > 0, words: asked })
          } else if (step.type === 'speaking') save({ answer: 'said', correct: true })
          else {
            const correct = right(id)
            save({ answer: '', correct })
            if (!correct) save({ answer: '', correct: true, retry: true })
          }
        }
      attempts = [...attempts, ...added]
      lengths.push(questions)
      reviewed.push(reviews)
      if (parts.some((p) => p.type === 'lesson')) [lessonsDone, lastLesson] = [lessonsDone + 1, d + 1]
      else if (parts[0]?.reason.kind === 'due') alone++
    }
  }
  const states = [...courseProgress(content, attempts.filter((a) => !repeated(a))).values()]
  return { waiting, late, lengths, reviewed, times, attempts, lessonsDone, lastLesson, alone, seen: states.filter((p) => p.state !== 'unseen').length, mastered: states.filter((p) => p.state === 'mastered').length }
}

const mean = (list: readonly number[]) => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length)
const range = (list: readonly number[]) => (list.length ? `${Math.min(...list)} à ${Math.max(...list)}` : '-')
const fixed = (n: number, digits = 1) => n.toFixed(digits).replace('.', ',')
console.log(`${course.title} : ${days} jours, ${perDay} séance(s) par jour, ${first * 100} % puis ${again * 100} % de bonnes réponses`)
for (let seed = 1; seed <= seeds; seed++) {
  const r = simulate(seed)
  const late = Math.floor((days * 2) / 3)
  console.log(`\nTirage ${seed}`)
  console.log(`  Retard le plus long : ${Math.max(...r.late)} jours ; en moyenne, la plus en retard attend ${fixed(mean(r.late))} jours`)
  console.log(`  Notions en attente le matin, après le jour ${late} : ${range(r.waiting.slice(late))}, ${fixed(mean(r.waiting.slice(late)))} en moyenne`)
  console.log(`  Questions par séance : ${fixed(mean(r.lengths))}, dont ${fixed(mean(r.reviewed))} de révision ; ${Math.max(...r.lengths)} au plus`)
  console.log(`  Leçons faites : ${r.lessonsDone}, la dernière au jour ${r.lastLesson} ; séances de révision seule : ${r.alone}`)
  console.log(`  Notions vues : ${r.seen} ; acquises : ${r.mastered} ; réponses : ${r.attempts.length}`)
  console.log(`  Temps de nextSession : ${fixed(mean(r.times.slice(29 * perDay, 30 * perDay)))} ms au jour 30, ${fixed(mean(r.times.slice(-10)))} ms à la fin`)
}
