import type { Assessment, AssessmentQuestion } from '@libreanglais/schema'
import { dayNumber, dayOf, type Attempt } from './attempt.ts'
import { chaptersOf, chapterSteps } from './chapters.ts'
import type { CourseContent } from './course.ts'
import { checkpointOf, stagesOf, type Stage } from './path.ts'
import { byDate } from './state.ts'

/** One try, from its first answer. */
export interface AssessmentRun {
  level: string
  /** What was drawn, in order. */
  questions: string[]
  answers: Attempt[]
}

/** Every try on a level, the oldest first. Nothing is stored but the answers. */
export function assessmentRuns(attempts: readonly Attempt[], courseId: string, level: string): AssessmentRun[] {
  const runs: AssessmentRun[] = []
  for (const a of attempts.filter((a) => a.courseId === courseId && a.source === 'assessment').toSorted(byDate)) {
    if (a.drawn) runs.push({ ...a.drawn, answers: [a] })
    else {
      const run = runs.findLast((r) => r.questions.includes(a.stepId))
      if (run && !run.answers.some((b) => b.stepId === a.stepId)) run.answers.push(a)
    }
  }
  return runs.filter((r) => r.level === level)
}

/** What is left to answer. A question that left the bank is not asked any more. */
export const questionsLeft = (bank: Assessment, run: AssessmentRun): AssessmentQuestion[] =>
  run.questions.flatMap((id) => (run.answers.some((a) => a.stepId === id) ? [] : bank.questions.find((q) => q.step.id === id) ?? []))

/** The try to go on with: started today or yesterday. Later, it would be another test. */
export function openRun(bank: Assessment, runs: readonly AssessmentRun[], today: string): AssessmentRun | null {
  const last = runs.at(-1)
  return last && questionsLeft(bank, last).length && dayNumber(today) - dayNumber(dayOf(last.answers.at(-1)!.at)) <= 1 ? last : null
}
export const finishedRun = (bank: Assessment, runs: readonly AssessmentRun[]) => runs.findLast((r) => !questionsLeft(bank, r).length) ?? null

/** One finished try a day: the next one comes after a night, and some reviews. */
export const canRetry = (run: AssessmentRun, today: string) => dayNumber(today) > dayNumber(dayOf(run.answers.at(-1)!.at))

/**
 * The questions of a new try, part after part. First the ones never asked, or asked longest ago.
 * Each type of exercise has its share of the part, and a skill comes back only when the others were asked.
 */
export function drawAssessment(bank: Assessment, runs: readonly AssessmentRun[], random: () => number = Math.random): string[] {
  const last = new Map(runs.flatMap((r, i) => r.answers.map((a) => [a.stepId, i + 1] as const)))
  return bank.parts.flatMap((part) => {
    const own = bank.questions.filter((q) => q.part === part.id).map((q) => ({ q, last: last.get(q.step.id) ?? 0, at: random() }))
    const types = [...new Set(own.map(({ q }) => q.step.type))]
    const left = new Set(own)
    const skills = new Map<string, number>()
    const picked: AssessmentQuestion[] = []
    for (let i = 0; picked.length < part.ask && left.size; i++) {
      const met = (q: AssessmentQuestion) => skills.get(q.skill) ?? 0
      const [next] = [...left].filter(({ q }) => q.step.type === types[i % types.length]).toSorted((a, b) => a.last - b.last || met(a.q) - met(b.q) || a.at - b.at)
      if (!next) continue
      left.delete(next)
      skills.set(next.q.skill, met(next.q) + 1)
      picked.push(next.q)
    }
    /* One type after the other: sound on, then reading. */
    return types.flatMap((t) => picked.filter((q) => q.step.type === t)).map((q) => q.step.id)
  })
}

export interface AssessmentPart {
  id: string
  title: string
  asked: number
  right: number
  min: number
  held: boolean
}
export interface AssessmentResult {
  parts: AssessmentPart[]
  asked: number
  right: number
  /** Right answers needed. */
  pass: number
  /** `close`: near the number needed, or one part is too weak. */
  verdict: 'ready' | 'close' | 'later'
  /** Questions that could not be heard. */
  skipped: number
}

/** When some questions could not be heard, the same shares of right answers are needed on the others. */
export function assessmentResult(bank: Assessment, run: AssessmentRun): AssessmentResult {
  const partOf = new Map(bank.questions.map((q) => [q.step.id, q.part]))
  const known = run.answers.filter((a) => partOf.has(a.stepId))
  const counted = known.filter((a) => !a.assisted)
  const share = (needed: number, of: number, asked: number) => Math.ceil((needed * asked) / of)
  const parts = bank.parts.map(({ id, title, ask, min: needed }): AssessmentPart => {
    const own = counted.filter((a) => partOf.get(a.stepId) === id)
    const right = own.filter((a) => a.correct).length
    const min = share(needed, ask, own.length)
    return { id, title, asked: own.length, right, min, held: own.length > 0 && right >= min }
  })
  const total = bank.parts.reduce((n, p) => n + p.ask, 0)
  const right = counted.filter((a) => a.correct).length
  const pass = share(bank.pass, total, counted.length)
  const verdict = right >= pass && parts.every((p) => p.held) ? 'ready' : right >= share(bank.close, total, counted.length) ? 'close' : 'later'
  return { parts, asked: counted.length, right, pass, verdict, skipped: known.length - counted.length }
}

/** The stage that follows the one checked, when there is one. */
export function stageAfter(content: CourseContent, level: string): Stage | null {
  const stages = stagesOf(content)
  const at = stages.findIndex((s) => s.level === level)
  return at < 0 ? null : stages[at + 1] ?? null
}

/**
 * The assessment that comes next on the path: every lesson of the level is done, and its review too. It never blocks:
 * once something was started or chosen further on, it is not offered again, and stays in the path.
 * The last level has one too, even when nothing follows it yet.
 */
export function assessmentDue(content: CourseContent, attempts: readonly Attempt[], chapter?: string): Assessment | null {
  const stages = stagesOf(content)
  const begun = (stage: Stage) => stage.chapters.some((c) => chapterSteps(content, attempts, c).some((s) => s.state !== 'unseen'))
  for (const bank of content.assessments ?? []) {
    const at = stages.findIndex((s) => s.level === bank.level)
    const stage = stages[at]
    const after = stages.slice(at + 1)
    if (!stage) continue
    if (after.some((s) => s.chapters.some((c) => chapter !== undefined && c.skills.includes(chapter)) || begun(s))) continue
    if (stage.chapters.some((c) => chapterSteps(content, attempts, c).some((s) => s.state === 'unseen'))) continue
    const review = checkpointOf(content, attempts, stage.chapters.at(-1)!.id)
    if (review && review.state !== 'done') continue
    if (!finishedRun(bank, assessmentRuns(attempts, content.course.id, bank.level))) return bank
  }
  return null
}

/** Chapters with the most mistakes, the first ones to take again. */
export function weakChapters(content: CourseContent, run: AssessmentRun, size = 3) {
  const wrong = run.answers.filter((a) => !a.correct && !a.assisted)
  return chaptersOf(content)
    .map((chapter) => ({ chapter, mistakes: wrong.filter((a) => chapter.skills.includes(a.skillId)).length }))
    .filter((c) => c.mistakes > 0)
    .toSorted((a, b) => b.mistakes - a.mistakes)
    .slice(0, size)
}
