import { chaptersOf, nextQuestion, stagesOf, type PlacementAnswer } from '@libreanglais/progress'
import { checkCourse, isAssessable, isScored, published } from '@libreanglais/schema'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { CONVERSATIONS } from './conversations.ts'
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
    assert.deepEqual(Object.keys(story.levels), stagesOf(content).map((s) => s.level), 'one sentence per level')

    /* Chapters are sorted by level. A level given too low would put a rule after the lesson that needs it. */
    const path = chaptersOf(content).flatMap((c) => c.skills)
    for (const skill of content.course.skills)
      for (const id of skill.requires) if (path.includes(id)) assert.ok(path.indexOf(id) < path.indexOf(skill.id), `${skill.id} comes before ${id}`)

    const dialogues = content.lessons.flatMap((l) => l.steps.flatMap((s) => (s.type === 'dialogue' ? [{ key: `${l.id}/${s.id}`, lesson: l.id, lines: s.lines }] : [])))
    const heard = content.lessons.flatMap((l) => l.steps.flatMap((s) => (s.type === 'listening' ? [{ key: `${l.id}/${s.id}`, lesson: l.id, speaker: s.speaker }] : [])))
    const asked = checked.assessments.flatMap((a) => a.questions)
    heard.push(...asked.flatMap(({ lesson, step: s }) => (s.type === 'listening' ? [{ key: `${lesson}/${s.id}`, lesson, speaker: s.speaker }] : [])))
    const spoken = content.lessons.filter((l) => l.steps.some((s) => s.type === 'reading') || !l.steps.some(isScored)).map((l) => ({ lesson: l.id }))
    assert.deepEqual(Object.keys(story.scenes).filter((key) => !heard.some((h) => h.key === key)).toSorted(), dialogues.map((d) => d.key).toSorted(), 'one scene per dialogue')
    assert.deepEqual(Object.keys(story.next).toSorted(), [...new Set([...dialogues, ...heard, ...spoken].map((d) => d.lesson))].toSorted(), 'one sentence after each lesson with a dialogue, or something to hear, to read or to say')
    for (const h of heard) if (h.speaker) assert.ok(story.cast[h.speaker] ?? story.cast[h.key], `no face for ${h.speaker} in ${h.key}`)
    for (const s of [...content.lessons.flatMap((l) => l.steps), ...asked.map((q) => q.step)]) if (s.type === 'reading' && s.form === 'message') assert.ok(story.cast[s.from!], `no face for ${s.from} in ${s.id}`)
    for (const d of dialogues)
      for (const line of d.lines) if (line.kind === 'said') assert.ok(story.cast[line.speaker] ?? story.cast[d.key], `no face for ${line.speaker} in ${d.key}`)
    for (const who of [story.intro.who, ...Object.values(story.episodes).map((e) => e.who)]) assert.ok(story.cast[who], `no face for ${who}`)

    /* « Je connais déjà », for every skill: no question needs a voice. */
    for (const { id: only } of content.course.skills) {
      const answers: PlacementAnswer[] = []
      for (let q = nextQuestion(content, answers, only); q; q = nextQuestion(content, answers, only)) {
        assert.ok(isAssessable(content.lessons.find((l) => l.id === q.lessonId)!.steps.find((s) => s.id === q.stepId)!))
        answers.push({ ...q, correct: true })
      }
    }

    if (CONVERSATIONS[id]) assert.deepEqual(Object.keys(CONVERSATIONS[id]).toSorted(), chapters.toSorted(), 'one conversation per chapter')
    for (const scene of Object.values(CONVERSATIONS[id] ?? {})) {
      assert.ok(story.cast[scene.who], `no face for ${scene.who}`)
      assert.ok(dialogues.some((d) => d.key === scene.replay), `« ${scene.replay} » is not a dialogue`)
    }

    const stepOf = (at: { lesson: string; step: string }) => content.lessons.find((l) => l.id === at.lesson)?.steps.find((step) => step.id === at.step)
    const shown = stepOf(story.tour)
    assert.ok(shown?.type === 'dialogue' && shown.lines[0]?.kind === 'said' && shown.lines[1]?.kind === 'reply', 'an exercise that can be shown')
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
