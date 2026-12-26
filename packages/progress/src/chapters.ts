import { isExercise } from '@opentrame/schema'
import { dayOf, type Attempt } from './attempt.ts'
import { attemptsOf, courseProgress, isPassed, key, lessonsOf, taught, type CourseContent } from './course.ts'
import type { SkillState } from './state.ts'

/** A few lessons with one aim. Nothing is stored: chapters follow from the course. */
export interface Chapter {
  /** Its last skill, the one that gives the aim. */
  id: string
  title: string
  skills: string[]
  /** False: skills that no aim needs, grouped by theme. */
  main: boolean
}

/**
 * A skill practised in a dialogue is an aim: its chapter holds the skills it requires, then itself.
 * The other skills are grouped by theme. A course without dialogue has one chapter per skill.
 */
export function chaptersOf(content: CourseContent): Chapter[] {
  const { skills, themes } = content.course
  const aims = skills.filter((s) => lessonsOf(content, s.id).some((l) => l.steps.some((step) => step.type === 'dialogue')))
  if (!aims.length) return skills.map((s) => ({ id: s.id, title: s.title, skills: [s.id], main: true }))

  const used = new Set<string>()
  const chapters = aims.map((aim): Chapter => {
    const own: string[] = []
    const add = (id: string) => {
      const skill = skills.find((s) => s.id === id)
      if (!skill || used.has(id)) return
      used.add(id)
      skill.requires.forEach(add)
      own.push(id)
    }
    add(aim.id)
    return { id: aim.id, title: aim.title, skills: own, main: true }
  }).filter((c) => c.skills.length)
  const rest = skills.filter((s) => !used.has(s.id))
  for (const theme of themes) {
    const own = rest.filter((s) => s.theme === theme.id).map((s) => s.id)
    if (own.length) chapters.push({ id: own.at(-1)!, title: theme.title, skills: own, main: false })
  }
  return chapters
}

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
      state: passed || l.steps.every((s) => !isExercise(s) || done.has(key(l.id, s.id))) ? progress.get(skillId)!.state : ('unseen' as const),
    }))
  })
}

/** Mastered lessons of a chapter at the end of each day with answers in it. */
export function chapterHistory(content: CourseContent, attempts: readonly Attempt[], chapter: Chapter): { day: string; mastered: number }[] {
  const own = attemptsOf(attempts, content.course.id).filter((a) => chapter.skills.includes(a.skillId))
  const days = [...new Set(own.map((a) => dayOf(a.at)))].sort()
  return days.map((day) => ({
    day,
    mastered: chapterSteps(content, own.filter((a) => dayOf(a.at) <= day), chapter).filter((s) => s.state === 'mastered').length,
  }))
}
