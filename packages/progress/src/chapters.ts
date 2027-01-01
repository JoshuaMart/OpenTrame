import { LEVELS, neededSteps, type Course } from '@opentrame/schema'
import type { Attempt } from './attempt.ts'
import { courseProgress, isPassed, key, lessonsOf, taught, type CourseContent } from './course.ts'
import { perContent } from './memo.ts'
import type { SkillState } from './state.ts'

/** A few lessons with one aim. Nothing is stored: chapters follow from the course. */
export interface Chapter {
  /** Its last skill, the one that gives the aim. */
  id: string
  title: string
  skills: string[]
  /** The highest level of its skills: what the learner needs to finish it. In a course with stages, the stage. Null without either. */
  level: string | null
}

/** Levels or stages of a course, in order. */
export const ranksOf = (course: Course): readonly string[] => course.stages?.map((s) => s.id) ?? LEVELS
const rankOf = (skill: Course['skills'][number]) => skill.level ?? skill.stage ?? null

/**
 * A skill practised in a dialogue is an aim: its chapter holds the skills it requires, then itself.
 * The other skills are grouped by theme and level. A course without dialogue has one chapter per skill.
 * Lower levels come first. Inside a level, the order is the one of the course, aims before the rest.
 */
export const chaptersOf = perContent((content: CourseContent): readonly Chapter[] => {
  const { skills, themes } = content.course
  const ranks = ranksOf(content.course)
  const rank = (level: string | null) => (level === null ? ranks.length : ranks.indexOf(level))
  const chapter = (title: string, own: string[]): Chapter => ({
    id: own.at(-1)!,
    title,
    skills: own,
    level: skills.flatMap((s) => (own.includes(s.id) && rankOf(s)) || []).toSorted((a, b) => rank(a) - rank(b)).at(-1) ?? null,
  })
  const byLevel = <T extends { level: string | null }>(list: T[]) => list.toSorted((a, b) => rank(a.level) - rank(b.level))

  /* By level, so that an aim does not take the skills that an easier one needs. */
  const aims = skills
    .filter((s) => lessonsOf(content, s.id).some((l) => l.steps.some((step) => step.type === 'dialogue')))
    .toSorted((a, b) => rank(rankOf(a)) - rank(rankOf(b)))
  if (!aims.length) return byLevel(skills.map((s) => chapter(s.title, [s.id])))

  const used = new Set<string>()
  const chapters = aims.flatMap((aim) => {
    const own: string[] = []
    const add = (id: string) => {
      const skill = skills.find((s) => s.id === id)
      if (!skill || used.has(id)) return
      used.add(id)
      skill.requires.forEach(add)
      own.push(id)
    }
    add(aim.id)
    return own.length ? [chapter(aim.title, own)] : []
  })
  const rest = skills.filter((s) => !used.has(s.id))
  for (const theme of themes) {
    const own = rest.filter((s) => s.theme === theme.id)
    for (const level of new Set(own.map(rankOf))) {
      const same = own.filter((s) => rankOf(s) === level)
      chapters.push(chapter(same.length === 1 ? same[0]!.title : theme.title, same.map((s) => s.id)))
    }
  }
  return byLevel(chapters)
})

export const chapterOf = (content: CourseContent, skillId: string) => chaptersOf(content).find((c) => c.skills.includes(skillId))

/** One lesson of a chapter. `unseen` until every exercise was done, then the state of its skill. */
export interface ChapterStep {
  lessonId: string
  skillId: string
  state: SkillState
}

export function chapterSteps(content: CourseContent, attempts: readonly Attempt[], chapter: Chapter): ChapterStep[] {
  const progress = courseProgress(content, attempts)
  const done = taught(content, attempts)
  return chapter.skills.flatMap((skillId) => {
    /* A skill passed at the assessment has nothing left to learn, only to confirm. */
    const passed = isPassed(content, attempts, skillId)
    return lessonsOf(content, skillId).map((l) => ({
      lessonId: l.id,
      skillId,
      state: passed || neededSteps(l).every((s) => done.has(key(l.id, s.id))) ? progress.get(skillId)!.state : ('unseen' as const),
    }))
  })
}
