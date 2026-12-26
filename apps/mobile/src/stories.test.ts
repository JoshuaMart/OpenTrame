import { chaptersOf } from '@opentrame/progress'
import { checkCourse, published } from '@opentrame/schema'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { STORIES } from './stories.ts'

const root = join(import.meta.dirname, '../../../content/courses')

/* A story points at lessons by their identifiers and texts. When a lesson changes, this says what no longer matches. */
for (const [id, story] of Object.entries(STORIES))
  test(`the story of ${id} matches its lessons`, () => {
    const files = (readdirSync(join(root, id), { recursive: true }) as string[])
      .filter((f) => f.endsWith('.yaml'))
      .map((path) => ({ path, source: readFileSync(join(root, id, path), 'utf8') }))
    const checked = checkCourse(id, files)
    const content = { course: published(checked.course!), lessons: checked.lessons.map((l) => l.lesson) }

    const chapters = chaptersOf(content).map((c) => c.id)
    assert.deepEqual(Object.keys(story.episodes).toSorted(), chapters.toSorted(), 'one episode per chapter')

    /* Chapters are sorted by level. A level given too low would put a rule after the lesson that needs it. */
    const path = chaptersOf(content).flatMap((c) => c.skills)
    for (const skill of content.course.skills)
      for (const id of skill.requires) if (path.includes(id)) assert.ok(path.indexOf(id) < path.indexOf(skill.id), `${skill.id} comes before ${id}`)

    const dialogues = content.lessons.flatMap((l) => l.steps.flatMap((s) => (s.type === 'dialogue' ? [{ key: `${l.id}/${s.id}`, lesson: l.id, lines: s.lines }] : [])))
    assert.deepEqual(Object.keys(story.scenes).toSorted(), dialogues.map((d) => d.key).toSorted(), 'one scene per dialogue')
    assert.deepEqual(Object.keys(story.next).toSorted(), [...new Set(dialogues.map((d) => d.lesson))].toSorted(), 'one sentence after each lesson with a dialogue')
    for (const d of dialogues)
      for (const line of d.lines) if (line.kind === 'said') assert.ok(story.cast[line.speaker] ?? story.cast[d.key], `no face for ${line.speaker} in ${d.key}`)
    for (const who of [story.intro.who, ...Object.values(story.episodes).map((e) => e.who)]) assert.ok(story.cast[who], `no face for ${who}`)

    const stepOf = (at: { lesson: string; step: string }) => content.lessons.find((l) => l.id === at.lesson)?.steps.find((step) => step.id === at.step)
    const shown = stepOf(story.tour)
    assert.ok(shown?.type === 'chess-line' || (shown?.type === 'dialogue' && shown.lines[0]?.kind === 'said' && shown.lines[1]?.kind === 'reply'), 'an exercise that can be shown')
    if (story.mistake) {
      const { reply } = story.mistake
      const step = stepOf(story.mistake)
      assert.ok(step?.type === 'dialogue' && step.lines.some((l) => l.kind === 'reply' && l.options.some((o) => o.text === reply && !o.correct)), `« ${reply} » is not a wrong reply`)
    }

    for (const [lesson, replies] of Object.entries(story.reactions)) {
      const options = dialogues.filter((d) => d.lesson === lesson).flatMap((d) => d.lines.flatMap((l) => (l.kind === 'reply' ? l.options : [])))
      for (const reply of Object.keys(replies)) assert.equal(options.find((o) => o.text === reply)?.correct, false, `${lesson}: « ${reply} » is not a wrong reply`)
    }
  })
