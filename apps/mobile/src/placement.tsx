import { chapterOf, MAX_QUESTIONS, nextQuestion, PASS, placementResult, type PlacementAnswer } from '@opentrame/progress'
import { StepView } from '@opentrame/ui'
import { useState } from 'react'
import { contentOf, go, type AppState } from './app.ts'
import { Home, theme, Title } from './screens.tsx'
import { plural } from './words.ts'

/** Address: `<course>` for the whole assessment, `<course>/<skill>` for « Je connais déjà ». */
export function Placement({ route, app }: { route: string; app: AppState }) {
  const [courseId = '', only] = route.split('/')
  const content = contentOf(courseId)
  const [begun, setBegun] = useState(only !== undefined)
  const [stopped, setStopped] = useState(false)
  const [answers, setAnswers] = useState<PlacementAnswer[]>([])
  if (!content) return <Home app={app} />
  const { course, lessons } = content
  const skill = course.skills.find((s) => s.id === only)
  /* The course is followed at the end only: leaving the test must not skip the choice of a start. */
  const back = only ? `chapter/${courseId}/${only}` : app.followed.includes(content) ? 'path' : `start/${courseId}`

  if (!begun)
    return (
      <main className="page" style={theme(course)}>
        <a className="link" href={`#${back}`}>Retour</a>
        <Title>Test rapide</Title>
        <p>
          {MAX_QUESTIONS} questions au plus, sur les notions du cours. Il sert seulement à savoir par où commencer : il ne mesure pas
          votre niveau. Il n’y a pas de correction pendant le test.
        </p>
        <p>Si vous ne savez pas, dites-le plutôt que de deviner.</p>
        <button type="button" className="primary" onClick={() => setBegun(true)}>Commencer</button>
      </main>
    )

  const question = stopped ? null : nextQuestion(content, answers, only)
  const step = question && lessons.find((l) => l.id === question.lessonId)?.steps.find((s) => s.id === question.stepId)
  if (question && step) {
    const save = (answer: string, correct: boolean) => {
      app.record({ ...question, courseId, answer, correct, assisted: false, retry: false, source: 'placement' })
      setAnswers([...answers, { ...question, correct }])
    }
    return (
      <main className="page doing" style={theme(course)}>
        <div className="bar">
          <button type="button" className="link" onClick={() => (answers.length ? setStopped(true) : go(back))}>Arrêter</button>
          <span>{only ? `Question ${answers.length + 1} sur ${PASS}` : `Question ${answers.length + 1}`}</span>
        </div>
        <Title key={answers.length}>{skill?.title ?? 'Test rapide'}</Title>
        <StepView
          key={`${question.lessonId}/${question.stepId}`}
          exam
          step={step}
          lang={course.targetLanguage}
          nextLabel=""
          onAnswer={(a) => save(a.answer, a.correct)}
          onNext={() => {}}
        />
        <button type="button" className="secondary" onClick={() => save('unknown', false)}>Je ne sais pas</button>
      </main>
    )
  }

  const result = placementResult(content, answers)
  const own = result.skills.find((s) => s.id === only)
  if (own)
    return (
      <main className="page" style={theme(course)}>
        <Title>{skill?.title ?? ''}</Title>
        <p className="lead">
          {own.verdict === 'passed'
            ? 'Réussi. Une bonne réponse un autre jour, et cette notion sera acquise.'
            : own.verdict === 'failed'
              ? 'Pas encore. Une leçon vous aidera à la revoir.'
              : 'Pas assez de réponses pour conclure.'}
        </p>
        <a className="primary" href={`#${back}`}>Revenir au chapitre</a>
      </main>
    )

  const start = result.start ?? undefined
  const chapter = start && chapterOf(content, start)
  const titles = (verdict: string) => result.skills.filter((r) => r.verdict === verdict).map((r) => course.skills.find((s) => s.id === r.id)!.title)
  const [passed, failed, untested] = [titles('passed'), titles('failed'), titles('untested')]
  return (
    <main className="page" style={theme(course)}>
      {/* The advice first: the detail is only there to explain it. */}
      <Title>{chapter ? 'Voici par où commencer' : 'Tout est réussi'}</Title>
      {chapter ? (
        <p className="lead"><b>{chapter.title}</b></p>
      ) : (
        <p className="lead">Une bonne réponse un autre jour, et ces notions seront acquises.</p>
      )}
      <button
        type="button"
        className="primary"
        onClick={() => {
          app.follow(courseId, start ? { start } : {})
          const parts = app.next(content, { start, focus: app.profile.focus[courseId] })
          if (chapter && parts.length) app.begin(content, parts)
          else go('')
        }}
      >
        {chapter ? 'Commencer' : 'Continuer'}
      </button>
      {passed.length > 0 && <><h2>✓ Réussi</h2><p>{passed.join(', ')}.</p></>}
      {failed.length > 0 && <><h2>À travailler</h2><p>{failed.join(', ')}.</p></>}
      {untested.length > 0 && <p className="muted">{plural(untested.length, 'autre notion n’a pas été évaluée', 'autres notions n’ont pas été évaluées')}. Vous pouvez choisir un autre chapitre dans le parcours.</p>}
    </main>
  )
}
