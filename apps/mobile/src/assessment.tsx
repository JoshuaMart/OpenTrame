import {
  assessmentResult, assessmentRuns, canRetry, chapterOf, chapterSteps, drawAssessment, finishedRun, openRun, questionsLeft, stageAfter, weakChapters,
  type AssessmentRun, type CourseContent,
} from '@libreanglais/progress'
import type { Assessment as Bank } from '@libreanglais/schema'
import { Icon, SKIPPED, SpeechContext, Stage, StepView, type Answer } from '@libreanglais/ui'
import { useState } from 'react'
import { contentOf, go, type AppState } from './app.ts'
import { UNKNOWN } from './correction.ts'
import { Answers } from './result.tsx'
import { assessmentAim, assessmentName, Back, Home, stageIn, Title, usePlace } from './screens.tsx'
import { useSpeech } from './speech.ts'
import { cheerOf, episodeOf, introOf, stagingOf } from './staging.ts'
import { plural } from './words.ts'

/** Address: `<course>/<level>`. Before a try, during it, then its result, which stays readable. */
export function Assessment({ route, app }: { route: string; app: AppState }) {
  const [courseId = '', level] = route.split('/')
  const content = contentOf(courseId)
  const bank = content?.assessments?.find((a) => a.level === level)
  const speech = useSpeech(content?.course.targetLanguage)
  /** What was just drawn, until its first answer. */
  const [drawn, setDrawn] = useState<string[] | null>(null)
  const [doing, setDoing] = useState(false)
  const [again, setAgain] = useState(false)
  usePlace(content ? introOf(content).place : null)
  if (!content || !bank) return <Home app={app} />
  const { course } = content
  /* Someone who has not started yet came from the choice of a level. */
  const back = app.active ? '' : 'where'

  const runs = assessmentRuns(app.attempts, courseId, bank.level)
  const open = openRun(bank, runs, app.day)
  const finished = finishedRun(bank, runs)
  const total = bank.parts.reduce((n, p) => n + p.ask, 0)
  const name = assessmentName(bank.level)

  const left = drawn ? questionsLeft(bank, { level: bank.level, questions: drawn, answers: [] }) : open ? questionsLeft(bank, open) : []
  const question = doing ? left[0] : undefined
  if (question) {
    const size = drawn?.length ?? open!.questions.length
    const save = ({ answer, correct, assisted }: Pick<Answer, 'answer' | 'correct' | 'assisted'>) => {
      /* What cannot be heard is left out at once: choosing which one to leave out would change the result. */
      const answered = answer === SKIPPED ? left.filter((q) => q.step.type === 'listening') : [question]
      answered.forEach((q, i) =>
        app.record({
          courseId, skillId: q.skill, lessonId: q.lesson, stepId: q.step.id, answer, correct, assisted, retry: false, source: 'assessment',
          ...(q.word && { words: [q.word] }),
          ...(drawn && i === 0 && { drawn: { level: bank.level, questions: drawn } }),
        }),
      )
      setDrawn(null)
      setAgain(false)
      scrollTo(0, 0)
    }
    const at = size - left.length
    return (
      <main className="page doing">
        <div className="bar">
          <button type="button" className="back" onClick={() => { setDoing(false); setDrawn(null); go(back) }}><Icon name="close" />Arrêter</button>
          <span>Question {at + 1} sur {size}</span>
        </div>
        <progress className="session" max={size} value={at} aria-hidden="true" />
        <Title key={question.step.id}>{bank.parts.find((p) => p.id === question.part)!.title}</Title>
        <SpeechContext value={speech}>
          <StepView
            key={question.step.id}
            exam
            step={question.step}
            lang={course.targetLanguage}
            staging={stagingOf(content, chapterOf(content, question.skill)!, question.lesson, question.step.id)}
            nextLabel=""
            onAnswer={save}
            onNext={() => {}}
          />
        </SpeechContext>
        <button type="button" className="secondary quiet" onClick={() => save({ answer: UNKNOWN, correct: false, assisted: false })}>Je ne sais pas</button>
      </main>
    )
  }

  const begin = () => {
    if (!open) setDrawn(drawAssessment(bank, runs))
    setDoing(true)
  }
  /* A try that is not finished comes before the last result. */
  if (finished && !open && !again) return <Report content={content} app={app} bank={bank} run={finished} onRetry={() => setAgain(true)} />

  const intro = introOf(content)
  const spoken = bank.questions.some((q) => q.step.type === 'listening')
  return (
    <main>
      <Stage small place={intro.place} look={intro.look} bubble={null} />
      <div className="page">
        <Back to={back} />
        <Title>{name}</Title>
        <p>{total} questions nouvelles, environ vingt minutes. À la fin, vous saurez {assessmentAim(content, bank.level)}.</p>
        <p>Il faut {bank.pass} bonnes réponses, avec au moins{'\u00a0'}:</p>
        <ul>
          {bank.parts.map((p) => <li key={p.id}><b>{p.title}</b>{'\u00a0'}: {p.min} sur {p.ask}</li>)}
        </ul>
        <button type="button" className="primary" onClick={begin}>
          <span>{open ? 'Reprendre' : 'Commencer'}</span>
          {open && <small>{plural(questionsLeft(bank, open).length, 'question restante', 'questions restantes')}</small>}
        </button>
        <p>Les corrections viennent à la fin. Si vous ne savez pas, dites-le{'\u00a0'}: la notion reviendra en révision.</p>
        <p>{spoken && 'Il y aura des phrases à écouter. '}Vous pouvez vous arrêter, et reprendre jusqu’à demain.</p>
        <p className="muted">Le résultat ne bloque rien{'\u00a0'}: vous pourrez continuer dans tous les cas.{course.targetLanguage && ' Parler n’est pas évalué.'}{!bank.reviewers.length && ' Aucun professeur n’a encore relu ces questions.'}</p>
      </div>
    </main>
  )
}

const TITLES = { close: 'Presque', later: 'Pas encore' }

/** What the result says, where to go, then each answer. */
function Report({ content, app, bank, run, onRetry }: { content: CourseContent; app: AppState; bank: Bank; run: AssessmentRun; onRetry: () => void }) {
  const { course } = content
  const result = assessmentResult(bank, run)
  const { verdict, parts, right, asked, pass, skipped } = result
  const intro = introOf(content)
  const after = stageAfter(content, bank.level)
  const ahead = after?.chapters.find((c) => chapterSteps(content, app.attempts, c).some((s) => s.state === 'unseen'))
  const begun = after?.chapters.some((c) => chapterSteps(content, app.attempts, c).some((s) => s.state !== 'unseen'))
  const weak = weakChapters(content, run)
  const short = parts.filter((p) => p.asked > 0 && !p.held)
  const goOn = () => {
    if (!ahead) return go('')
    /* The path goes on from there. Without a start, it would come back to the first episode after this one. */
    const start = ahead.skills[0]!
    const choices = { start, focus: app.profile.focus[course.id], chapter: ahead.id }
    app.follow(course.id, { start, chapter: ahead.id })
    app.begin(content, app.next(content, choices))
  }
  const next = ahead && `${begun ? 'Continuer' : 'Commencer'} ${stageIn(after!.level!)}`
  const ready = verdict === 'ready'
  return (
    <main>
      <Stage place={intro.place} look={intro.look} mood={verdict === 'later' ? 'smile' : 'grin'} bubble={cheerOf(content, 'cheers', ready ? 1 : Math.min(right / Math.max(asked, 1), 0.6))} />
      <div className="page">
        <p className="ep">{assessmentName(bank.level)}</p>
        <Title>{ready ? (after ? `Vous pouvez commencer ${stageIn(after.level!)}` : 'C’est réussi') : TITLES[verdict]}</Title>
        <p className="lead">{plural(right, 'bonne réponse', 'bonnes réponses')} sur {asked}. Il en fallait {pass}.</p>
        <ol className="levels">
          {parts.filter((p) => p.asked > 0).map((p) => (
            <li key={p.id} className={p.held ? 'held' : 'work'}>
              <b>{p.right}<span className="hidden"> bonnes réponses</span></b>
              <small>sur {p.asked}</small>
              <small>{p.title}</small>
            </li>
          ))}
        </ol>
        {!ready && right >= pass && short.length > 0 && <p>Le total suffit, mais il faut aussi {short.map((p) => `${p.min} bonnes réponses en ${p.title.toLowerCase()}`).join(' et ')}.</p>}
        {skipped > 0 && <p>{plural(skipped, 'question à écouter n’a pas compté', 'questions à écouter n’ont pas compté')}{'\u00a0'}: ce résultat ne dit rien de ce que vous comprenez à l’oral.</p>}
        {ready && !after && <p>La suite du cours n’est pas encore écrite. En attendant, vos révisions continuent.</p>}
        {ready ? (
          next && <button type="button" className="primary" onClick={goOn}><span>{next}</span><Icon name="go" /></button>
        ) : (
          <>
            {weak.length > 0 && (
              <>
                <h2>{verdict === 'close' ? 'À revoir, puis nouvel essai' : 'Les épisodes à reprendre'}</h2>
                <ul className="rows">
                  {weak.map(({ chapter, mistakes }) => (
                    <li key={chapter.id}>
                      <a href={`#chapter/${course.id}/${chapter.id}`}>
                        <span><b>{episodeOf(content, chapter).title}</b><small>{chapter.title}, {plural(mistakes, 'erreur')}</small></span>
                        <Icon name="next" />
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {next && <button type="button" className="secondary" onClick={goOn}><span>Continuer quand même</span><small>{next}</small></button>}
          </>
        )}
        {canRetry(run, app.day) ? <button type="button" className="secondary" onClick={onRetry}>Faire un nouvel essai</button> : <p className="muted">Nouvel essai possible dès demain, avec d’autres questions.</p>}
        <a className="link" href={app.active ? '#' : '#where'}>{app.active ? 'Revenir au parcours' : 'Choisir un niveau'}</a>
        <p className="muted">C’est un repère, pas un diplôme.{course.targetLanguage && ' Parler n’est pas évalué.'}{!bank.reviewers.length && ' Aucun professeur n’a encore relu ces questions.'}</p>
        <h2>Vos réponses</h2>
        <p className="muted">Les erreurs d’abord. Ce que vous avez manqué reviendra en révision.</p>
        <Answers content={content} app={app} test={run.answers.filter((a) => !a.assisted)} stepOf={(a) => bank.questions.find((q) => q.step.id === a.stepId)?.step} />
      </div>
    </main>
  )
}
