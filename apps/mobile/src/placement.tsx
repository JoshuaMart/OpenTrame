import { MAX_QUESTIONS, nextQuestion, PASS, placementResult, type PlacementAnswer, type Verdict } from '@opentrame/progress'
import { StepView } from '@opentrame/ui'
import { useState } from 'react'
import { contentOf, go, type AppState } from './app.ts'
import { Home, theme, Title } from './screens.tsx'

const VERDICTS: Record<Verdict, string> = { passed: '✓ Réussie', failed: 'À travailler', untested: 'Pas évaluée' }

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

  if (!begun)
    return (
      <main className="page" style={theme(course)}>
        <a className="link" href="#">Retour</a>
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
          <button type="button" className="link" onClick={() => (answers.length ? setStopped(true) : go(only ? 'path' : ''))}>Arrêter</button>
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
  const start = course.skills.find((s) => s.id === result.start)
  const own = result.skills.find((s) => s.id === only)
  return (
    <main className="page" style={theme(course)}>
      <Title>{only ? (skill?.title ?? '') : 'Résultat du test'}</Title>
      {own ? (
        <p className="lead">
          {own.verdict === 'passed'
            ? 'Réussi. Une bonne réponse un autre jour, et cette notion sera acquise.'
            : own.verdict === 'failed'
              ? 'Pas encore. Une leçon vous aidera à la revoir.'
              : 'Pas assez de réponses pour conclure.'}
        </p>
      ) : (
        <>
          <ul className="results">
            {result.skills.map((r) => (
              <li key={r.id}>
                <b>{course.skills.find((s) => s.id === r.id)!.title}</b>
                <span>{VERDICTS[r.verdict]}</span>
              </li>
            ))}
          </ul>
          {result.skills.some((r) => r.verdict === 'passed') && <p>Une notion réussie sera acquise après une bonne réponse un autre jour.</p>}
          {start && <p>Nous vous conseillons de commencer par <b>{start.title}</b>. Vous pourrez en choisir une autre dans le parcours.</p>}
        </>
      )}
      <button
        type="button"
        className="primary"
        onClick={() => {
          if (!only && start) app.follow(courseId, start.id)
          go(only ? 'path' : '')
        }}
      >
        {only ? 'Revenir au parcours' : 'Continuer'}
      </button>
    </main>
  )
}
