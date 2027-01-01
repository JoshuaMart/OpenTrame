import { z } from 'zod'
import { stepSchema, type Course, type Lesson, type Step, type StepOf } from './course.ts'
import { flag, id, integer, text, version } from './fields.ts'
import { parseFile, type Issue } from './parse.ts'

type QuestionStep = StepOf<'gap-choice' | 'listening' | 'reading'>
const ASKED: readonly Step['type'][] = ['gap-choice', 'listening', 'reading']

const question = z.strictObject({
  part: id,
  skill: id,
  /** The lesson a mistake leads to. */
  lesson: id,
  /** The word that is asked, as in the list of the lesson: a mistake is about this word, not about the whole list. */
  word: text.optional(),
  step: stepSchema.refine((s) => ASKED.includes(s.type), 'une question est un gap-choice, un listening ou un reading').transform((s) => s as QuestionStep),
})

/** Questions to know if a level is held. They are never in a lesson: otherwise, they would measure memory. */
export const assessmentSchema = z
  .strictObject({
    schema: version,
    /** The level, or the stage of the course, that is checked. */
    level: text,
    ai: flag.default(false),
    reviewers: z.array(id),
    /** Right answers needed over the whole, and the number under which it is too early. */
    pass: integer,
    close: integer,
    /** `ask`: questions drawn for one try. `min`: right answers needed in this part. */
    parts: z.array(z.strictObject({ id, title: text, ask: integer, min: integer })).min(1),
    questions: z.array(question).min(1),
  })
  .superRefine(({ parts, pass, close, questions }, ctx) => {
    const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message })
    const total = parts.reduce((n, p) => n + p.ask, 0)
    if (pass > total) issue(['pass'], `un essai n’a que ${total} questions`)
    if (close > pass) issue(['close'], 'close est plus petit que pass')
    parts.forEach((p, i) => {
      if (p.min > p.ask) issue(['parts', i, 'min'], `cette partie n’a que ${p.ask} questions`)
      const own = questions.filter((q) => q.part === p.id)
      /* Two tries, with no question in common. */
      if (own.length < p.ask * 2) issue(['parts', i], `il faut ${p.ask * 2} questions pour deux essais différents, il y en a ${own.length}`)
    })
    questions.forEach((q, i) => {
      if (!parts.some((p) => p.id === q.part)) issue(['questions', i, 'part'], `la partie ${q.part} n’existe pas`)
      if (questions.findIndex((other) => other.step.id === q.step.id) !== i) issue(['questions', i, 'step', 'id'], 'cet identifiant existe déjà')
      if (q.step.type === 'reading' && q.step.questions.length > 1) issue(['questions', i, 'step', 'questions'], 'une seule question par texte : chacune compte pour une réponse')
    })
  })

export type Assessment = z.output<typeof assessmentSchema>
export type AssessmentQuestion = Assessment['questions'][number]

const plain = (s: string) => s.toLowerCase().replace(/’/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim()
/** What is read or heard, in the language being learnt. A short line, such as « Closed on Sundays », can be met anywhere. */
const SHORT = 4
function sentencesOf(step: Step): string[] {
  const right = (options: readonly { text: string; correct: boolean }[]) => options.find((o) => o.correct)?.text ?? ''
  const all =
    step.type === 'gap-choice' ? [`${step.before} ${right(step.options)} ${step.after}`]
    : step.type === 'explanation' ? (step.examples ?? []).map((e) => e.text)
    : step.type === 'dialogue' ? step.lines.map((l) => (l.kind === 'said' ? l.text : right(l.options)))
    : step.type === 'reading' ? step.lines.map((l) => l.text)
    : step.type === 'listening' || step.type === 'speaking' ? [step.text]
    : []
  return all.map(plain).filter((s) => s.split(' ').length >= SHORT)
}

/** Checks a file of questions against the lessons of its course. */
export function checkAssessment(file: string, source: string, course: Course, lessons: readonly Lesson[]): { data: Assessment | null; issues: Issue[] } {
  const { data, issues, issue } = parseFile(file, source, assessmentSchema)
  if (!data) return { data, issues }
  const levels = course.stages?.map((s) => s.id) ?? [...new Set(course.skills.flatMap((s) => s.level ?? []))]
  if (!levels.some((l) => l === data.level)) issues.push(issue(['level'], `le cours n’a pas de niveau ${data.level}`))
  const taught = new Map(lessons.flatMap((l) => l.steps.flatMap((s) => sentencesOf(s).map((t) => [t, l.id] as const))))
  const asked = new Map<string, string>()
  data.questions.forEach((q, i) => {
    const at = (...path: (string | number)[]) => ['questions', i, ...path]
    const skill = course.skills.find((s) => s.id === q.skill)
    const lesson = lessons.find((l) => l.id === q.lesson)
    if (!skill) issues.push(issue(at('skill'), `la notion ${q.skill} n’existe pas`))
    else if (!lesson || !skill.lessons.includes(q.lesson)) issues.push(issue(at('lesson'), `la notion ${q.skill} n’a pas de leçon ${q.lesson}`))
    else {
      if (q.word && !lesson.steps.some((s) => s.type === 'words' && s.words.some((w) => w.text === q.word))) issues.push(issue(at('word'), `ce mot n’est pas dans la leçon ${q.lesson}`))
      /* An answer is saved under its lesson: it must not look like one of its exercises. */
      if (lesson.steps.some((s) => s.id === q.step.id)) issues.push(issue(at('step', 'id'), `la leçon ${q.lesson} a déjà cet identifiant`))
    }
    for (const sentence of sentencesOf(q.step)) {
      const from = taught.get(sentence)
      if (from) issues.push(issue(at('step'), `cette phrase est déjà dans la leçon ${from} : « ${sentence} »`))
      const before = asked.get(sentence)
      if (before) issues.push(issue(at('step'), `cette phrase est déjà dans la question ${before}`))
      asked.set(sentence, q.step.id)
    }
  })
  return { data, issues }
}
