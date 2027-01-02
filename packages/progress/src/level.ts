import { isAssessable, type Level } from '@libreanglais/schema'
import { dayOf, type Attempt } from './attempt.ts'
import type { CourseContent } from './course.ts'
import { perContent } from './memo.ts'
import { stagesOf } from './path.ts'
import type { PlacementAnswer, Question } from './placement.ts'

/** Questions needed before saying anything about a level. */
const ENOUGH = 2
const HELD = 0.7

export interface LevelResult {
  level: Level
  asked: number
  right: number
  /** `unknown`: not enough questions. */
  verdict: 'held' | 'work' | 'unknown'
}

/**
 * An estimate, never a certificate: the levels of the skills are those of the author, and a quick test has a few questions.
 * `estimate` is the highest level held, with no failed level below it. Null for a course without levels, or when nothing is held.
 */
export function estimateLevel({ course }: CourseContent, answers: readonly { skillId: string; correct: boolean }[]): { levels: LevelResult[]; estimate: Level | null } {
  const order = [...new Set(course.skills.flatMap((s) => s.level ?? []))].toSorted()
  const levels = order.map((level): LevelResult => {
    const own = answers.filter((a) => course.skills.find((s) => s.id === a.skillId)?.level === level)
    const right = own.filter((a) => a.correct).length
    return { level, asked: own.length, right, verdict: own.length < ENOUGH ? 'unknown' : right / own.length >= HELD ? 'held' : 'work' }
  })
  const firstWeak = levels.findIndex((l) => l.verdict === 'work')
  const below = firstWeak < 0 ? levels : levels.slice(0, firstWeak)
  return { levels, estimate: below.findLast((l) => l.verdict === 'held')?.level ?? null }
}

/** Questions of the quick test on one level. Three right answers hold it, two mistakes end the test. */
const PER_LEVEL = 4
const WRONG = 2

/** `count` items of the list, at regular distances. */
function spread<T>(list: readonly T[], count: number): T[] {
  const size = Math.min(count, list.length)
  return Array.from({ length: size }, (_, i) => list[Math.floor(((i + 0.5) * list.length) / size)]!)
}

/**
 * The questions of each level, in the order of the path: a rule, then a list of words, so that neither hides the other.
 * One question for each skill, never a dialogue: it would be too long here.
 */
const questionsOf = perContent((content: CourseContent): Question[][] =>
  stagesOf(content).map((stage) => {
    const { course, lessons } = content
    const pool = stage.chapters.flatMap((c) => c.skills).flatMap((skillId) => {
      const skill = course.skills.find((s) => s.id === skillId)!
      if ((skill.level ?? null) !== stage.level) return []
      const steps = skill.lessons.flatMap((lessonId) => lessons.find((l) => l.id === lessonId)?.steps.filter((s) => isAssessable(s) && s.type !== 'dialogue').map((s) => ({ skillId, lessonId, stepId: s.id, words: s.type === 'words' })) ?? [])
      return steps.slice(0, 1)
    })
    const [lists, rules] = [pool.filter((q) => q.words), pool.filter((q) => !q.words)]
    const asked = spread(rules, PER_LEVEL - Math.min(lists.length, PER_LEVEL / 2))
    const words = spread(lists, PER_LEVEL - asked.length)
    return Array.from({ length: PER_LEVEL }, (_, i) => [asked[i], words[i]]).flat().flatMap((q) => (q ? [{ skillId: q.skillId, lessonId: q.lessonId, stepId: q.stepId }] : []))
  }),
)

const same = (a: Question, b: Question) => a.lessonId === b.lessonId && a.stepId === b.stepId

/** Questions of a whole quick test, for someone who holds every level. */
export const mostQuestions = (content: CourseContent) => questionsOf(content).flat().length

/** Next question of the quick test, or null at the end. It starts with the easiest level, and goes on while levels are held. */
export function nextLevelQuestion(content: CourseContent, answers: readonly PlacementAnswer[]): Question | null {
  const { levels } = estimateLevel(content, answers)
  for (const [i, questions] of questionsOf(content).entries()) {
    const own = answers.filter((a) => questions.some((q) => same(a, q)))
    const right = own.filter((a) => a.correct).length
    const left = questions.find((q) => !own.some((a) => same(a, q)))
    if (left && right < PER_LEVEL - WRONG + 1 && own.length - right < WRONG) return left
    if (levels[i]?.verdict !== 'held') return null
  }
  return null
}

/**
 * The skill where the path starts after a quick test: the first one of the level above the estimate.
 * A few questions can find a level, not one episode among thirty. The last level again when nothing follows it.
 */
export function startAfter(content: CourseContent, estimate: Level | null): string | undefined {
  const stages = stagesOf(content)
  const at = stages.findIndex((s) => s.level === estimate && estimate !== null)
  return (stages[at + 1] ?? stages[at])?.chapters[0]?.skills[0]
}

/** Before the 0.4.0, a quick test had ten questions at most, chosen in another way. */
const OLD_TEST = 10
/** Fewer skills than this: it was « Je connais déjà », or a test stopped at once. */
const SEVERAL = 3

/**
 * The answers of the last quick test, found again among all the answers. Empty if there was none.
 * The questions follow from the answers: the test is the last run that matches them, and « Je connais déjà » after it is left out.
 */
export function lastTest(content: CourseContent, attempts: readonly Attempt[]): Attempt[] {
  const all = attempts.filter((a) => a.courseId === content.course.id && a.source === 'placement').toSorted((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
  for (let from = all.length - 1; from >= 0; from--) {
    const test: Attempt[] = []
    let next = nextLevelQuestion(content, test)
    for (let a = all[from]; a && next && same(a, next); a = all[from + test.length]) {
      test.push(a)
      next = nextLevelQuestion(content, test)
    }
    if (test.length && (!next || test.length >= SEVERAL)) return test
  }

  const test: Attempt[] = []
  for (const a of all.toReversed()) {
    if (test.length === OLD_TEST || test.some((t) => same(t, a)) || (test[0] && dayOf(test[0].at) !== dayOf(a.at))) break
    test.unshift(a)
  }
  return new Set(test.map((a) => a.skillId)).size >= SEVERAL ? test : []
}
