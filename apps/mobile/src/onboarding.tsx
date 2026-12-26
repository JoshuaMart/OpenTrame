import { StepView } from '@opentrame/ui'
import { useState } from 'react'
import { contentOf, courses, go, type AppState } from './app.ts'
import { About, reportUrl } from './doing.tsx'
import { CourseCards, StartPoint, Title } from './screens.tsx'
import { byStory, demoOf, pitchOf, stagingOf } from './staging.ts'

/** First screen: what the app teaches and how, then the only choice it needs. */
export function Welcome({ app }: { app: AppState }) {
  const list = courses.toSorted(byStory)
  const known = app.attempts.length > 0
  const subjects = new Intl.ListFormat('fr', { type: 'disjunction' }).format(list.map((c) => pitchOf(c).subject))
  return (
    <main className="page">
      <p className="brand">OpenTrame</p>
      <Title>{known ? 'Que voulez-vous apprendre\u00a0?' : `Apprenez ${subjects}`}</Title>
      <p>
        {known
          ? 'Votre progression est toujours là. Reprenez un cours quand vous voulez.'
          : 'Des leçons courtes, une histoire à suivre, et une explication chaque fois que vous vous trompez.'}
      </p>
      {!known && <h2>Par quoi commencer{'\u00a0'}?</h2>}
      <CourseCards list={list} to={known ? 'start' : 'try'} />
      <p className="muted">Gratuit, sans compte et sans publicité.</p>
      <a className="link" href="#backup">Reprendre une sauvegarde</a>
    </main>
  )
}

/** One real exercise of the course, to see how it works. Nothing is recorded. */
export function Try({ id, app }: { id: string; app: AppState }) {
  const [answered, setAnswered] = useState(false)
  const content = contentOf(id)
  const demo = content && demoOf(content)
  if (!content || !demo) return <StartPoint id={id} app={app} />
  const { chapter, lesson, step } = demo
  return (
    <main className="page doing">
      <div className="bar">
        <a className="link" href="#">Retour</a>
        <span className="where">
          <a className="link" href={`#start/${id}`}>Passer</a>
          <About lesson={lesson} report={reportUrl(id, lesson.id, step.id)} />
        </span>
      </div>
      <Title>Un exemple, pour voir</Title>
      <StepView
        step={step}
        lang={content.course.targetLanguage}
        staging={stagingOf(content, chapter, lesson.id, step.id)}
        nextLabel="Continuer"
        onAnswer={() => setAnswered(true)}
        onNext={() => go(`start/${id}`)}
      />
      {answered && <p className="muted">Tout le cours marche comme ça : vous essayez, puis on vous explique.</p>}
    </main>
  )
}
