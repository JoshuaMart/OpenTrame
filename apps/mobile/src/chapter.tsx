import { canAssess, chapterOf, chaptersOf, checkpointOf, checkpointSession, courseProgress, lessonActivity, type CourseContent } from '@opentrame/progress'
import { isScored, type Step } from '@opentrame/schema'
import { Stage } from '@opentrame/ui'
import { useState } from 'react'
import { contentOf, type AppState } from './app.ts'
import { conversationOf } from './conversation.tsx'
import { Back, chapterSummary, Home, LevelMark, stageName, stageReview, Steps, Title, usePlace } from './screens.tsx'
import { episodeOf } from './staging.ts'
import { plural, whenIs } from './words.ts'

const kindOf = ({ lessons }: CourseContent, id: string) => {
  const has = (type: Step['type']) => lessons.find((l) => l.id === id)!.steps.some((s) => s.type === type)
  return has('sounds') ? 'Prononciation' : has('dialogue') ? 'Dialogue' : has('listening') ? 'Écoute' : has('reading') ? 'Lecture' : lessons.find((l) => l.id === id)!.steps.some(isScored) ? 'Leçon' : 'À voix haute'
}

/** « 3 leçons, puis 3 dialogues et 1 écoute » when the chapter has both. */
function contents(content: CourseContent, ids: string[]): string {
  const n = (kind: string) => ids.filter((id) => kindOf(content, id) === kind).length
  const taught = n('Leçon') + n('Prononciation')
  const used = [n('Dialogue') && plural(n('Dialogue'), 'dialogue'), n('Écoute') && plural(n('Écoute'), 'écoute'), n('Lecture') && plural(n('Lecture'), 'lecture'), n('À voix haute') && `${n('À voix haute')} à voix haute`].filter(Boolean)
  if (!used.length || !taught) return `${plural(ids.length, 'leçon')}.`
  return `${plural(taught, 'leçon')} pour apprendre, puis ${used.join(', ').replace(/, ([^,]*)$/, ' et $1')} pour vous en servir.`
}

/** Address: `<course>/<skill>`, any skill of the chapter. */
export function ChapterPage({ route, app }: { route: string; app: AppState }) {
  const [courseId = '', skillId = ''] = route.split('/')
  const content = contentOf(courseId)
  const chapter = content && chapterOf(content, skillId)
  const { steps, next, done } = content && chapter ? chapterSummary(content, app, chapter) : { steps: [], next: undefined, done: 0 }
  const [open, setOpen] = useState(next)
  usePlace(content && chapter ? episodeOf(content, chapter).place : null)
  if (!content || !chapter) return <Home app={app} />
  const { course } = content
  const episode = episodeOf(content, chapter)
  const progress = courseProgress(content, app.attempts)
  const focus = app.profile.focus[courseId] ?? []
  const review = checkpointOf(content, app.attempts, chapter.id)
  const conversation = conversationOf(content, chapter)

  /** The chapter becomes the current one: the home screen and the next sessions follow it. */
  const goOn = () => {
    const choices = { chapter: chapter.id }
    app.follow(courseId, choices)
    app.begin(content, app.next(content, choices))
  }
  return (
    <main>
      <Stage small place={episode.place} look={episode.look} bubble={episode.bubble} />
      <div className="page">
      <Back to="">Tout le parcours</Back>
      <p className="ep">{stageName(content, chapter.level) ?? course.title} · Épisode {episode.number} sur {chaptersOf(content).length}</p>
      <Title>{episode.title}</Title>
      {episode.title !== chapter.title && <p className="lead">{chapter.title}</p>}
      <p className="place"><Steps steps={steps} now={next} />{done === steps.length ? 'Toutes les leçons sont faites' : `${plural(done, 'leçon faite', 'leçons faites')} sur ${steps.length}`}</p>
      {episode.text && <p>{episode.text}</p>}
      <p className="muted">{contents(content, steps.map((s) => s.lessonId))}</p>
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
                <b>{title} <LevelMark content={content} skillId={id} /></b>
                <small>
                  {kindOf(content, lessonId)} {state === 'unseen' ? (lessonId === next ? 'à faire maintenant' : 'à faire') : kindOf(content, lessonId) === 'Dialogue' ? 'fait' : 'faite'}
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
        {review && (
          <li className={`review ${review.state}`}>
            <div className="step">
              <b>{review.stage ? stageReview(content, chapter.level) : 'Révision de l’épisode'}</b>
              <small>{review.state === 'done' ? 'Faite' : review.state === 'ready' ? 'À faire' : review.stage ? `Après les leçons ${course.stages ? 'de l’étape' : chapter.level ? 'du niveau' : 'du cours'}` : 'Après les leçons de l’épisode'}</small>
            </div>
            {review.state === 'ready' && (
              <div className="detail"><button type="button" className="primary" onClick={() => app.begin(content, checkpointSession(content, app.attempts, chapter.id))}>Réviser</button></div>
            )}
          </li>
        )}
        {conversation && (
          <li className="review">
            <div className="step">
              <b>{conversation.title}</b>
              <small>Conversation libre avec une IA, facultative</small>
            </div>
            <div className="detail"><a className="secondary" href={`#talk/${courseId}/${chapter.id}`}>Ouvrir la conversation</a></div>
          </li>
        )}
      </ol>
      </div>
    </main>
  )
}
