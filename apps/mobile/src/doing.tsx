import { chapterOf, courseProgress } from '@opentrame/progress'
import { STATE_NAMES, StateMark, StepView } from '@opentrame/ui'
import { useState } from 'react'
import { go, type AppState, type Session } from './app.ts'
import { ChapterHero, chapterSummary, theme, Title } from './screens.tsx'
import { whenIs } from './words.ts'

const REPOSITORY = 'https://github.com/JoshuaMart/OpenTrame'

function reportUrl(courseId: string, lessonId: string, stepId: string) {
  const place = `${courseId} / ${lessonId} / ${stepId}`
  return `${REPOSITORY}/issues/new?${new URLSearchParams({ title: `Erreur dans ${place}`, body: `Exercice : ${place}\n\nCe qui ne va pas :\n` })}`
}

export function Doing({ session, app }: { session: Session; app: AppState }) {
  const { content, parts } = session
  const { course, lessons } = content
  const [at, setAt] = useState(0)
  /** Result of the first try of each exercise. */
  const [results, setResults] = useState<Record<string, boolean>>({})
  const places = parts.flatMap((part) => part.steps.map((s) => ({ ...s, part })))
  const place = places[at]
  const lesson = lessons.find((l) => l.id === place?.lessonId)
  const step = lesson?.steps.find((s) => s.id === place?.stepId)
  if (!place || !lesson || !step) return <Finished session={session} app={app} results={Object.values(results)} />

  const id = `${lesson.id}/${step.id}`
  return (
    <main className="page doing" style={theme(course)}>
      <div className="bar">
        <a className="link" href={`#${session.from}`}>Quitter</a>
        <span>{place.part.reason.kind === 'due' && 'À revoir · '}<span className="hidden">Étape </span>{at + 1} sur {places.length}</span>
      </div>
      <Title key={at}>{lesson.title}</Title>
      <StepView
        key={id}
        step={step}
        lang={course.targetLanguage}
        nextLabel={at === places.length - 1 ? 'Terminer' : 'Continuer'}
        onNext={() => setAt(at + 1)}
        onAnswer={(a) => {
          if (results[id] === undefined) setResults({ ...results, [id]: a.correct && !a.assisted })
          app.record({
            ...a,
            courseId: course.id,
            skillId: place.part.skillId,
            lessonId: lesson.id,
            stepId: step.id,
            source: place.part.type,
          })
        }}
      />
      <footer>
        {(lesson.ai || !lesson.reviewers.length) && (
          <p className="muted">{lesson.ai ? 'Leçon écrite avec l’IA' : 'Leçon'}{lesson.reviewers.length ? '.' : ', pas encore relue par une personne.'}</p>
        )}
        <a className="link" href={reportUrl(course.id, lesson.id, step.id)} target="_blank" rel="noreferrer">Signaler une erreur</a>
      </footer>
    </main>
  )
}

/** What moved, what comes back, and what follows: going on never needs the home screen. */
function Finished({ session, app, results }: { session: Session; app: AppState; results: boolean[] }) {
  const { content, parts } = session
  const { course, lessons } = content
  const main = parts.at(-1)!
  const chapter = chapterOf(content, main.skillId)!
  const progress = courseProgress(content, app.attempts)
  const skills = [...new Set(parts.map((p) => p.skillId))].map((id) => ({ ...course.skills.find((s) => s.id === id)!, ...progress.get(id)! }))
  const { done, line } = chapterSummary(content, app, chapter)
  const next = app.next(content)
  const following = next.at(-1)
  const goesOn = following && (following.type === 'lesson' || following.reason.kind === 'due')
  const right = results.filter(Boolean).length
  const other = app.followed.find((c) => c.course.id !== course.id)
  return (
    <main>
      <ChapterHero content={content} app={app} chapter={chapter} title={main.type === 'review' ? 'Révision terminée' : done === line.total ? 'Chapitre terminé' : 'Une leçon de plus'} />
      <div className="page" style={theme(course)}>
        {results.length > 0 && <p className="lead">{right} sur {results.length} du premier coup, sans aide.</p>}
        <div className="stack">
          {goesOn ? (
            <>
              <button type="button" className="primary" onClick={() => app.begin(content, next)}>
                <span>Continuer</span>
                <small>{lessons.find((l) => l.id === following.steps[0]!.lessonId)!.title}</small>
              </button>
              <a className="secondary" href="#">Arrêter ici</a>
            </>
          ) : (
            <a className="primary" href="#">Revenir à l’accueil</a>
          )}
        </div>
        <ul className="states">
          {skills.map((s) => (
            <li key={s.id}>
              <span className="tint"><StateMark state={s.state} /></span>
              <p><b>{s.title}</b> {STATE_NAMES[s.state]}{s.due && `, à revoir ${whenIs(s.due, app.day)}`}</p>
            </li>
          ))}
        </ul>
        {skills.some((s) => s.state === 'fragile') && <p className="muted">Une notion fragile devient acquise après trois réussites de suite, sur deux jours différents.</p>}
        {other && (
          <button type="button" className="link" onClick={() => { app.show(other.course.id); go('') }}>
            Passer à l’autre cours : {other.course.title}
          </button>
        )}
      </div>
    </main>
  )
}
