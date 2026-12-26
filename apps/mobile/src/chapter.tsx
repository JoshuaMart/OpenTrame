import { canAssess, chapterOf, courseProgress, lessonActivity, type CourseContent } from '@opentrame/progress'
import { STATE_NAMES } from '@opentrame/ui'
import { useState } from 'react'
import { contentOf, type AppState } from './app.ts'
import { chapterSummary, Home, theme, Title } from './screens.tsx'
import { plural, whenIs } from './words.ts'

/** « 3 règles, puis 3 dialogues » when the chapter has both. */
function contents({ lessons }: CourseContent, ids: string[]): string {
  const talks = ids.filter((id) => lessons.find((l) => l.id === id)!.steps.some((s) => s.type === 'dialogue')).length
  if (!talks || talks === ids.length) return `${plural(ids.length, 'leçon')}.`
  return `${plural(ids.length - talks, 'leçon')} pour apprendre, puis ${plural(talks, 'dialogue')} pour vous en servir.`
}

/** Address: `<course>/<skill>`, any skill of the chapter. */
export function ChapterPage({ route, app }: { route: string; app: AppState }) {
  const [courseId = '', skillId = ''] = route.split('/')
  const content = contentOf(courseId)
  const chapter = content && chapterOf(content, skillId)
  const steps = content && chapter ? chapterSummary(content, app, chapter).steps : []
  const next = steps.find((s) => s.state === 'unseen')?.lessonId
  const [open, setOpen] = useState(next)
  if (!content || !chapter) return <Home app={app} />
  const { course } = content
  const progress = courseProgress(content, app.attempts)
  const focus = app.profile.focus[courseId] ?? []

  /** The chapter becomes the current one: the home screen and the next sessions follow it. */
  const goOn = () => {
    const choices = { chapter: chapter.id }
    app.follow(courseId, choices)
    app.begin(content, app.next(content, choices))
  }
  return (
    <main className="page" style={theme(course)}>
      <a className="link" href="#path">Retour</a>
      <Title>{chapter.title}</Title>
      <p>{contents(content, steps.map((s) => s.lessonId))}</p>
      <ol className="way">
        {steps.map(({ lessonId, skillId: id, state }) => {
          const skill = course.skills.find((s) => s.id === id)!
          const p = progress.get(id)!
          const title = content.lessons.find((l) => l.id === lessonId)!.title
          const isOpen = open === lessonId
          const activity = isOpen ? lessonActivity(content, app.attempts, lessonId) : null
          return (
            <li key={lessonId} className={state}>
              <button type="button" className="step" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? undefined : lessonId)}>
                <b>{title}</b>
                <small>
                  {STATE_NAMES[state]}
                  {state !== 'unseen' && p.due && `, à revoir ${whenIs(p.due, app.day)}`}
                  {focus.includes(skill.theme) && ', prioritaire'}
                </small>
              </button>
              {activity && (
                <div className="detail">
                  {lessonId === next ? (
                    <button type="button" className="primary" onClick={goOn}>{steps[0]!.state === 'unseen' ? 'Commencer' : 'Continuer'}</button>
                  ) : (
                    <button type="button" className="secondary" onClick={() => app.begin(content, [activity])}>{activity.type === 'review' ? 'Refaire les exercices' : 'Faire cette leçon'}</button>
                  )}
                  {state === 'unseen' && p.streak < 2 && canAssess(content, id) && (
                    <a className="link" href={`#test/${courseId}/${id}`} aria-label={`Je connais déjà : ${skill.title}`}>Je connais déjà</a>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </main>
  )
}
