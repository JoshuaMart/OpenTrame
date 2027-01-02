import { z } from 'zod'
import { flag, id, integer, text, version } from './fields.ts'

const colour = z.string().regex(/^#[0-9a-f]{6}$/i, 'écrire une couleur comme "#5c1a49", entre guillemets')

export const LEVELS = ['A1', 'A2', 'B1', 'B2'] as const

export type Level = (typeof LEVELS)[number]

const skill = z.strictObject({
  id,
  title: text,
  theme: id,
  level: z.enum(LEVELS, 'écrire A1, A2, B1 ou B2').optional(),
  /** Skills to know before this one. */
  requires: z.array(id).default([]),
  /** Close items of the CEFR-J Grammar Profile. A reference for the level, not a proof. */
  cefrj: z.array(integer).default([]),
  /** In the order they are taught. A lesson belongs to one skill. Empty: the skill is planned, and not shown. */
  lessons: z.array(id),
  /** Lessons made of exercises only, kept for the reviews: never on the path, never « to do ». */
  practice: z.array(id).default([]),
})

export const courseSchema = z.strictObject({
  schema: version,
  id,
  title: text,
  /** Language of the interface and explanations. */
  locale: z.string().regex(/^[a-z]{2}$/, 'écrire un code de langue, comme fr'),
  /** Language being learnt, for pronunciation and screen readers. */
  targetLanguage: z.string().regex(/^[a-z]{2}$/, 'écrire un code de langue, comme en').optional(),
  description: text,
  goal: text,
  colors: z.strictObject({ background: colour, line: colour, text: colour, lineOnWhite: colour }),
  themes: z.array(z.strictObject({ id, title: text, /** One of `groups`. */ group: id.optional() })).min(1),
  /** Themes that go together, such as grammar: shown under one title, and trained all at once. */
  groups: z.array(z.strictObject({ id, title: text })).min(1).optional(),
  /** The order is the order of the course. */
  skills: z.array(skill).min(1),
})

const explanation = z.strictObject({
  id,
  type: z.literal('explanation'),
  text,
  examples: z.array(z.strictObject({ text, translation: text })).optional(),
})

export const TENSES = ['present', 'perfect', 'past'] as const

const gapChoice = z
  .strictObject({
    id,
    type: z.literal('gap-choice'),
    context: text.optional(),
    before: z.string(),
    after: z.string(),
    translation: text,
    timeline: z.strictObject({ from: text }).optional(),
    options: z
      .array(
        z.strictObject({
          text,
          correct: flag.default(false),
          tense: z.enum(TENSES).optional(),
          feedback: text,
        }),
      )
      .min(2),
  })
  .superRefine((step, ctx) => {
    const correct = step.options.filter((o) => o.correct).length
    if (correct !== 1) ctx.addIssue({ code: 'custom', path: ['options'], message: `il faut une seule option correcte, il y en a ${correct}` })
    step.options.forEach((option, i) => {
      if (step.timeline && !option.tense)
        ctx.addIssue({ code: 'custom', path: ['options', i], message: 'avec timeline, chaque option a besoin de tense' })
      if (!step.timeline && option.tense)
        ctx.addIssue({ code: 'custom', path: ['options', i, 'tense'], message: 'tense ne sert qu’avec timeline' })
      if (step.options.findIndex((o) => o.text === option.text) !== i)
        ctx.addIssue({ code: 'custom', path: ['options', i, 'text'], message: 'cette option existe déjà' })
    })
  })

/** A line is said by someone else (`speaker`, `text`, `translation`), or is a reply to choose (`prompt`, `options`). */
const dialogueLine = z
  .strictObject({
    speaker: text.optional(),
    text: text.optional(),
    translation: text.optional(),
    /** What the learner wants to say, in the language of the interface. */
    prompt: text.optional(),
    options: z.array(z.strictObject({ text, correct: flag.default(false), feedback: text })).min(2).optional(),
  })
  .transform((line, ctx) => {
    const issue = (path: string[], message: string) => ctx.addIssue({ code: 'custom', path, message })
    if (line.options || line.prompt) {
      for (const key of ['speaker', 'text', 'translation'] as const) if (line[key]) issue([key], `une réponse à choisir n’a pas de ${key}`)
      if (!line.prompt) issue([], 'il manque prompt, ce que l’élève veut dire')
      if (!line.options) issue([], 'il manque options, les réponses proposées')
      const options = line.options ?? []
      const correct = options.filter((o) => o.correct).length
      if (line.options && correct !== 1) issue(['options'], `il faut une seule option correcte, il y en a ${correct}`)
      options.forEach((o, i) => {
        if (options.findIndex((other) => other.text === o.text) !== i) ctx.addIssue({ code: 'custom', path: ['options', i, 'text'], message: 'cette option existe déjà' })
      })
      return { kind: 'reply' as const, prompt: line.prompt ?? '', options }
    }
    for (const key of ['speaker', 'text', 'translation'] as const) if (!line[key]) issue([], `il manque ${key}`)
    return { kind: 'said' as const, speaker: line.speaker ?? '', text: line.text ?? '', translation: line.translation ?? '' }
  })

const dialogue = z.strictObject({
  id,
  type: z.literal('dialogue'),
  /** Where the learner is, and what is happening. */
  context: text,
  lines: z.array(dialogueLine).refine((lines) => lines.some((l) => l.kind === 'reply'), 'il faut au moins une réponse à choisir'),
})

/** Words of one theme: a list to hear, then a question on each. The wrong answers are the other words of the list. */
const words = z
  .strictObject({
    id,
    type: z.literal('words'),
    text,
    words: z.array(z.strictObject({ text, translation: text, /** A trap, or another form. */ note: text.optional() })).min(4).max(8),
  })
  .superRefine((step, ctx) => {
    /* Two words with the same meaning would both be right. */
    for (const key of ['text', 'translation'] as const)
      step.words.forEach((w, i) => {
        if (step.words.findIndex((other) => other[key] === w[key]) !== i) ctx.addIssue({ code: 'custom', path: ['words', i, key], message: 'cette réponse est déjà dans la liste' })
      })
  })

/** A sentence to hear, then one question on it. Its text is shown after the answer, or at once to someone who cannot listen. */
const listening = z
  .strictObject({
    id,
    type: z.literal('listening'),
    /** Where the learner is, and who speaks to whom. */
    context: text,
    /** None for an announcement or a recorded message: nobody is drawn. */
    speaker: text.optional(),
    /* A voice reads « 9.15 » or « £3 » in its own way: the answer must not depend on it. */
    text: text.regex(/^[^\d£€$%]*$/, 'écrire les nombres et les prix en lettres : chaque voix les lit à sa façon'),
    translation: text,
    question: text,
    /** The options are things to say, in the language being learnt. */
    reply: flag.default(false),
    options: z.array(z.strictObject({ text, correct: flag.default(false), feedback: text })).min(3, 'il faut au moins trois réponses'),
  })
  .superRefine(({ options }, ctx) => {
    const correct = options.filter((o) => o.correct).length
    if (correct !== 1) ctx.addIssue({ code: 'custom', path: ['options'], message: `il faut une seule option correcte, il y en a ${correct}` })
    options.forEach((o, i) => {
      if (options.findIndex((other) => other.text === o.text) !== i) ctx.addIssue({ code: 'custom', path: ['options', i, 'text'], message: 'cette option existe déjà' })
    })
  })

/** Something written that the learner could meet, then questions on it. Numbers and prices are welcome: nobody reads them aloud. */
const reading = z
  .strictObject({
    id,
    type: z.literal('reading'),
    /** Where the learner finds it. */
    context: text,
    form: z.enum(['message', 'email', 'sign'], 'écrire message, email ou sign'),
    /** Who wrote a message or an e-mail. */
    from: text.optional(),
    /** The subject of an e-mail, the big letters of a notice. */
    title: z.strictObject({ text, translation: text }).optional(),
    lines: z.array(z.strictObject({ text, translation: text })).min(2, 'il faut au moins deux lignes à lire').max(8, 'huit lignes au plus : au-delà, faire un deuxième texte'),
    questions: z
      .array(
        z.strictObject({
          question: text,
          /** The line that answers, from 1. It is marked after each answer. */
          line: integer,
          options: z.array(z.strictObject({ text, correct: flag.default(false), feedback: text })).min(3, 'il faut au moins trois réponses'),
        }),
      )
      .min(1)
      .max(3, 'trois questions au plus : au-delà, faire un deuxième texte'),
  })
  .superRefine(({ form, from, title, lines, questions }, ctx) => {
    const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message })
    if (form !== 'sign' && !from) issue([], 'il manque from, la personne qui écrit')
    if (form === 'sign' && from) issue(['from'], 'une affiche n’a pas de from')
    if (form !== 'message' && !title) issue([], 'il manque title, l’objet du courriel ou le titre de l’affiche')
    /* An answer is saved by its text: two questions cannot share one. */
    const all = questions.flatMap((q) => q.options.map((o) => o.text))
    let before = 0
    questions.forEach((q, i) => {
      const correct = q.options.filter((o) => o.correct).length
      if (correct !== 1) issue(['questions', i, 'options'], `il faut une seule option correcte, il y en a ${correct}`)
      if (q.line < 1 || q.line > lines.length) issue(['questions', i, 'line'], `le texte a ${lines.length} lignes`)
      q.options.forEach((o, j) => {
        if (all.indexOf(o.text) !== before + j) issue(['questions', i, 'options', j, 'text'], 'cette option existe déjà dans ce texte')
      })
      before += q.options.length
    })
  })

/** A sentence to hear, then to say. Nothing is judged: the learner compares the two. */
const speaking = z.strictObject({
  id,
  type: z.literal('speaking'),
  context: text.optional(),
  text: text.regex(/^[^\d£€$%]*$/, 'écrire les nombres et les prix en lettres : chaque voix les lit à sa façon'),
  translation: text,
  /** What to listen for, since nothing corrects the learner. */
  tip: text,
  /** The learner says it from `context` and `translation`, before reading or hearing it. */
  recall: flag.default(false),
})

/** One sound of the language, to recognise by ear. The options are words to compare, or, without `translation`, what one can hear in `text`. */
const sounds = z
  .strictObject({
    id,
    type: z.literal('sounds'),
    question: text,
    text: text.regex(/^[^\d£€$%]*$/, 'écrire les nombres et les prix en lettres : chaque voix les lit à sa façon'),
    translation: text,
    options: z.array(z.strictObject({ text, translation: text.optional(), correct: flag.default(false), feedback: text })).min(2).max(3, 'trois réponses au plus : au-delà, on oublie ce qu’on a entendu'),
  })
  .superRefine(({ text, options }, ctx) => {
    const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message })
    const correct = options.filter((o) => o.correct)
    if (correct.length !== 1) issue(['options'], `il faut une seule option correcte, il y en a ${correct.length}`)
    const words = options.filter((o) => o.translation)
    if (words.length && words.length < options.length) issue(['options'], 'translation : pour toutes les options, ou pour aucune')
    if (words.length && correct[0] && correct[0].text !== text) issue(['text'], 'avec des mots à comparer, text est celui de la bonne option')
    options.forEach((o, i) => {
      if (options.findIndex((other) => other.text === o.text) !== i) issue(['options', i, 'text'], 'cette option existe déjà')
    })
  })

export const stepSchema = z.discriminatedUnion('type', [explanation, gapChoice, dialogue, words, listening, speaking, sounds, reading])

export const lessonSchema = z
  .strictObject({
    schema: version,
    id,
    title: text,
    authors: z.array(id),
    /** Written with AI. Shown to the learner. */
    ai: flag.default(false),
    /** Empty: « non relue ». Only people who really approved the lesson. */
    reviewers: z.array(id),
    steps: z.array(stepSchema).min(1),
  })
  .superRefine((lesson, ctx) => {
    if (!lesson.authors.length && !lesson.ai)
      ctx.addIssue({ code: 'custom', path: ['authors'], message: 'il faut un auteur, ou ai: true' })
    const author = lesson.reviewers.findIndex((r) => lesson.authors.includes(r))
    if (author >= 0) ctx.addIssue({ code: 'custom', path: ['reviewers', author], message: 'un auteur ne relit pas sa propre leçon' })
  })

export type Course = z.output<typeof courseSchema>
export type Lesson = z.output<typeof lessonSchema>
export type Step = z.output<typeof stepSchema>
export type StepOf<T extends Step['type']> = Extract<Step, { type: T }>

const EXERCISES: readonly Step['type'][] = ['gap-choice', 'dialogue', 'words', 'listening', 'speaking', 'sounds', 'reading']
export const isExercise = (step: Step) => EXERCISES.includes(step.type)
/** Has a right answer. A review made of sentences to repeat would never end: nothing in it counts. */
export const isScored = (step: Step) => isExercise(step) && step.type !== 'speaking'
/**
 * What makes a lesson done. A sentence to say closes a lesson of exercises without holding it back:
 * one added later never sends a finished lesson back to « to do ». A lesson made of sentences only needs them all.
 */
export const neededSteps = (lesson: { steps: readonly Step[] }) => {
  const scored = lesson.steps.filter(isScored)
  return scored.length ? scored : lesson.steps.filter(isExercise)
}
/** Can be asked in an assessment, which has no voice, and only ten short questions. */
export const isAssessable = (step: Step) => isScored(step) && step.type !== 'listening' && step.type !== 'sounds' && step.type !== 'reading'
