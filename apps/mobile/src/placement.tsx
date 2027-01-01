import { chapterOf, hasWords, MAX_QUESTIONS, nextQuestion, PASS, placementResult, type PlacementAnswer } from '@opentrame/progress'
import { Icon, Stage, StepView } from '@opentrame/ui'
import { useState } from 'react'
import { contentOf, go, type AppState } from './app.ts'
import { Result } from './result.tsx'
import { Back, Home, Title, usePlace } from './screens.tsx'
import { introOf, stagingOf } from './staging.ts'

/** Address: `<course>` for the whole assessment, `<course>/<skill>` for « Je connais déjà ». */
export function Placement({ route, app }: { route: string; app: AppState }) {
  const [courseId = '', only] = route.split('/')
  const content = contentOf(courseId)
  const [begun, setBegun] = useState(only !== undefined)
  const [stopped, setStopped] = useState(false)
  const [answers, setAnswers] = useState<PlacementAnswer[]>([])
  usePlace(content ? introOf(content).place : null)
  if (!content) return <Home app={app} />
  const { course, lessons } = content
  const skill = course.skills.find((s) => s.id === only)
  /* The course is followed at the end only: leaving the test must not skip the choice of a start. */
  const back = only ? `chapter/${courseId}/${only}` : app.followed.includes(content) ? 'progress' : `start/${courseId}`

  const intro = introOf(content)

  if (!begun)
    return (
      <main>
        <Stage small place={intro.place} look={intro.look} bubble={null} />
        <div className="page">
          <Back to={back} />
          <Title>Test rapide</Title>
          <p>{MAX_QUESTIONS} questions au plus. À la fin, vous aurez {course.skills.some((s) => s.level) && 'une idée de votre niveau, '}vos réponses corrigées et l’épisode où commencer.</p>
          <p>Si vous ne savez pas, dites-le. En devinant, vous risquez de commencer trop loin.</p>
          <button type="button" className="primary" onClick={() => setBegun(true)}>Commencer</button>

        </div>
      </main>
    )

  const question = stopped ? null : nextQuestion(content, answers, only)
  const step = question && lessons.find((l) => l.id === question.lessonId)?.steps.find((s) => s.id === question.stepId)
  if (question && step) {
    const save = (answer: string, correct: boolean, words?: string[]) => {
      app.record({ ...question, courseId, answer, correct, assisted: false, retry: false, source: 'placement', ...(words && { words }) })
      setAnswers([...answers, { ...question, correct }])
    }
    return (
      <main className={`page doing${step.type.startsWith('chess-') ? ' on-board' : ''}`}>
        <div className="bar">
          <button type="button" className="back" onClick={() => (answers.length ? setStopped(true) : go(back))}><Icon name="close" />Arrêter</button>
          <span>{only ? `Question ${answers.length + 1} sur ${PASS}` : `Question ${answers.length + 1}`}</span>
        </div>
        <Title key={answers.length}>{skill?.title ?? 'Test rapide'}</Title>
        <StepView
          key={`${question.lessonId}/${question.stepId}`}
          exam
          step={step}
          lang={course.targetLanguage}
          staging={stagingOf(content, chapterOf(content, question.skillId)!, question.lessonId, question.stepId)}
          nextLabel=""
          onAnswer={(a) => save(a.answer, a.correct, a.words)}
          onNext={() => {}}
        />
        <button type="button" className="secondary quiet" onClick={() => save('unknown', false)}>Je ne sais pas</button>
      </main>
    )
  }

  const own = placementResult(content, answers).skills.find((s) => s.id === only)
  if (own)
    return (
      <main className="page">
        <Title>{skill?.title ?? ''}</Title>
        <p className="lead">
          {own.verdict === 'passed'
            ? hasWords(content, own.id) ? 'C’est réussi. Les autres mots viendront en révision.' : 'C’est réussi. Encore une bonne réponse un autre jour, et ce sera acquis.'
            : own.verdict === 'failed'
              ? 'Pas encore. La leçon va vous aider.'
              : 'Il manque des réponses pour le dire.'}
        </p>
        <a className="primary" href={`#${back}`}>Revenir à l’épisode</a>
      </main>
    )

  /* The answers were just saved: they are the last ones of this course. */
  const test = app.attempts.filter((a) => a.courseId === courseId && a.source === 'placement').slice(-answers.length)
  return <Result content={content} app={app} test={test} />
}
