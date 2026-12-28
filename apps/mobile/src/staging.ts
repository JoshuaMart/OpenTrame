import { chapterOf, chaptersOf, type Chapter, type CourseContent } from '@opentrame/progress'
import type { Step, StepOf } from '@opentrame/schema'
import { lookOf, type Bubble, type Look, type Place, type Staging } from '@opentrame/ui'
import { STORIES } from './stories.ts'

export interface Scene {
  place: Place
  look: Look
  bubble: Bubble | null
}
export interface Episode extends Scene {
  number: number
  title: string
  text: string | null
}

/** French puts a space before these marks. It must not start a line. */
const glue = (text: string) => text.replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0')

const storyOf = ({ course }: CourseContent) => STORIES[course.id]
const castOf = (content: CourseContent, name: string, scene = '') => {
  const cast = storyOf(content)?.cast
  return cast?.[name] ?? cast?.[scene] ?? lookOf(name)
}
/** A key such as « lesson/step » is a face without a name. */
const named = (who: string) => (who.includes('/') ? undefined : who)

/** Courses with a story first, in the order of the stories. */
export const byStory = (a: CourseContent, b: CourseContent) => {
  const at = ({ course }: CourseContent) => (Object.keys(STORIES).indexOf(course.id) + 1 || Infinity)
  return at(a) === at(b) ? 0 : at(a) - at(b)
}

/** What the course is for, in a few words. */
export const pitchOf = (content: CourseContent): { subject: string; gain: string | null; level: string | null } =>
  storyOf(content)?.pitch ?? { subject: content.course.title, gain: null, level: null }

const find = (content: CourseContent, lessonId: string, stepId: string) => {
  const step = content.lessons.find((l) => l.id === lessonId)?.steps.find((s) => s.id === stepId)
  const skill = content.course.skills.find((s) => s.lessons.includes(lessonId))
  const chapter = skill && chapterOf(content, skill.id)
  return step && chapter ? { step, staging: stagingOf(content, chapter, lessonId, stepId) } : null
}

/** A face of the story, by its name or its key. */
export const faceOf = (content: CourseContent, who: string) => castOf(content, who)

/** How the course is presented to someone new, with a real exercise as the picture. */
export function tourOf(content: CourseContent): { title: string; text: string; step: Step; staging: Staging } | null {
  const tour = storyOf(content)?.tour
  const found = tour && find(content, tour.lesson, tour.step)
  return found ? { title: glue(tour.title), text: glue(tour.text), ...found } : null
}

/** A wrong reply of a lesson, with its explanation, and what the same person says after the right one. */
export function mistakeOf(content: CourseContent) {
  const mistake = storyOf(content)?.mistake
  const found = mistake && find(content, mistake.lesson, mistake.step)
  if (!found || found.step.type !== 'dialogue') return null
  const { lines } = found.step
  const at = lines.findIndex((l) => l.kind === 'reply' && l.options.some((o) => o.text === mistake.reply))
  const reply = lines[at]
  const said = lines[at - 1]
  const after = lines[at + 1]
  if (reply?.kind !== 'reply' || said?.kind !== 'said') return null
  return { reply: mistake.reply, feedback: reply.options.find((o) => o.text === mistake.reply)!.feedback, speaker: said.speaker, then: after?.kind === 'said' && after.speaker === said.speaker ? after.text : null, staging: found.staging, lang: content.course.targetLanguage }
}

/** Who welcomes the learner in this course. */
export function introOf(content: CourseContent): Scene & { text: string } {
  const intro = storyOf(content)?.intro
  if (!intro) return { place: 'street', look: lookOf(content.course.id), bubble: null, text: content.course.description }
  return { place: intro.place, look: castOf(content, intro.who), bubble: { name: intro.who, text: glue(intro.line), lang: content.course.targetLanguage }, text: glue(intro.text) }
}

/** A few words that fit the share of right answers, after the test or after a lesson. */
export function cheerOf(content: CourseContent, moment: 'cheers' | 'ends', ratio: number): Bubble | null {
  const story = storyOf(content)
  return story ? { name: moment === 'cheers' ? story.intro.who : undefined, text: glue(story[moment][ratio < 0.4 ? 0 : ratio < 0.7 ? 1 : 2]), lang: content.course.targetLanguage } : null
}

export function episodeOf(content: CourseContent, chapter: Chapter): Episode {
  const number = chaptersOf(content).findIndex((c) => c.id === chapter.id) + 1
  const told = storyOf(content)?.episodes[chapter.id]
  if (!told) return { number, title: chapter.title, text: null, place: 'street', look: lookOf(chapter.id), bubble: null }
  return {
    number,
    title: glue(told.title),
    text: glue(told.text),
    place: told.place,
    look: castOf(content, told.who),
    bubble: told.line ? { name: named(told.who), text: glue(told.line), lang: content.course.targetLanguage } : null,
  }
}

/** The first dialogue found in these lessons, as it starts. */
export function sceneIn(content: CourseContent, lessonIds: readonly string[]): Scene | null {
  for (const id of lessonIds) {
    const step = content.lessons.find((l) => l.id === id)?.steps.find((s): s is StepOf<'dialogue'> => s.type === 'dialogue')
    if (!step) continue
    const key = `${id}/${step.id}`
    const said = step.lines.find((l) => l.kind === 'said')
    const speaker = said?.speaker ?? ''
    return {
      place: storyOf(content)?.scenes[key]?.place ?? 'street',
      look: castOf(content, speaker, key),
      bubble: said && step.lines[0] === said ? { name: speaker, text: said.text, lang: content.course.targetLanguage } : null,
    }
  }
  return null
}

export const measureOf = (content: CourseContent) => storyOf(content)?.measure

/** What happens after a lesson. */
export const nextOf = (content: CourseContent, lessonId: string) => glue(storyOf(content)?.next[lessonId] ?? '') || null

export function stagingOf(content: CourseContent, chapter: Chapter, lessonId: string, stepId: string): Staging {
  const story = storyOf(content)
  const key = `${lessonId}/${stepId}`
  const episode = episodeOf(content, chapter)
  return {
    place: story?.scenes[key]?.place ?? episode.place,
    lead: episode.look,
    lookOf: (speaker) => castOf(content, speaker, key),
    react: (reply) => story?.reactions[lessonId]?.[reply] ?? story?.puzzled[reply.length % story.puzzled.length] ?? '…',
  }
}
