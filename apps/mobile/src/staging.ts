import { chaptersOf, type Chapter, type CourseContent } from '@opentrame/progress'
import type { StepOf } from '@opentrame/schema'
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
