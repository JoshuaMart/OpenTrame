import { chapterOf, estimateLevel, lastTest, lessonActivity, startAfter, type Attempt, type CourseContent } from '@libreanglais/progress'
import type { Step } from '@libreanglais/schema'
import { Icon, Stage } from '@libreanglais/ui'
import { contentOf, go, type AppState } from './app.ts'
import { correctionOf } from './correction.ts'
import { assessmentName, Home, Title, usePlace } from './screens.tsx'
import { cheerOf, episodeOf, introOf, measureOf } from './staging.ts'
import { plural } from './words.ts'

/** What the test says about the level, and what it does not say. */
function Level({ content, test }: { content: CourseContent; test: Attempt[] }) {
  const { levels, estimate } = estimateLevel(content, test)
  if (!levels.length) return <p>Ce test sert à savoir par où commencer. Il ne donne pas de niveau.</p>
  const at = levels.findIndex((l) => l.level === estimate)
  const above = levels[at + 1]
  return (
    <>
      <ol className="levels">
        {levels.map((l, i) => (
          <li key={l.level} className={i <= at ? 'held' : l.verdict === 'work' ? 'work' : undefined}>
            <b>{l.level}</b>
            <small>{l.asked ? `${l.right} sur ${l.asked}` : 'non testé'}</small>
          </li>
        ))}
      </ol>
      <p>
        {estimate
          ? above && (above.verdict === 'work' ? `Le niveau ${above.level} demande encore du travail. ` : `Vous êtes peut-être même un peu au-dessus, mais le test a posé trop peu de questions ${above.level} pour le dire. `)
          : levels[0]!.verdict === 'unknown' ? 'Il faudrait quelques réponses de plus pour estimer un niveau. ' : 'On va reprendre les bases, une scène après l’autre. '}
        <span className="muted">C’est une estimation{measureOf(content) && ` ${measureOf(content)}`}, d’après {plural(test.length, 'question')}. Aucun professeur n’a encore relu les niveaux du cours.</span>
      </p>
    </>
  )
}

/** `stepOf`: what was asked, when it is not in the lesson. */
export function Answers({ content, app, test, stepOf }: { content: CourseContent; app: AppState; test: Attempt[]; stepOf?: (a: Attempt) => Step | undefined }) {
  const { course, lessons } = content
  const list = test.flatMap((a) => {
    const step = stepOf ? stepOf(a) : lessons.find((l) => l.id === a.lessonId)?.steps.find((s) => s.id === a.stepId)
    const correction = step && correctionOf(step, a.answer)
    return correction ? [{ a, correction }] : []
  })
  const lang = (foreign: boolean) => (foreign ? course.targetLanguage : undefined)
  return (
    <ul className="answers">
      {list.toSorted((x, y) => Number(x.a.correct) - Number(y.a.correct)).map(({ a, correction: c }) => (
        <li key={a.id}>
          <details>
            <summary>
              <i className={a.correct ? 'right' : 'wrong'}><Icon name={a.correct ? 'check' : 'cross'} /><span className="hidden">{a.correct ? 'Juste' : 'Faux'}</span></i>
              <span lang={c.sentence && lang(c.foreign)}>{c.sentence ?? c.question}</span>
              <Icon name="down" />
            </summary>
            <dl>
              {c.sentence && <><dt>En français</dt><dd>{c.question}</dd></>}
              <dt>Votre réponse</dt>
              <dd>{c.given === null ? 'Je ne sais pas' : <b lang={lang(c.foreign)}>{c.given}</b>}</dd>
              {!a.correct && <><dt>La bonne réponse</dt><dd><b lang={lang(c.foreign)}>{c.expected}</b></dd></>}
            </dl>
            <p>{c.why}</p>
            {!a.correct && (
              <button type="button" className="secondary" onClick={() => { app.follow(course.id); app.begin(content, [lessonActivity(content, app.attempts, a.lessonId)!]) }}>
                <span>Voir la leçon</span>
                <small>{lessons.find((l) => l.id === a.lessonId)!.title}</small>
              </button>
            )}
          </details>
        </li>
      ))}
    </ul>
  )
}

export function Result({ content, app, test }: { content: CourseContent; app: AppState; test: Attempt[] }) {
  const { course } = content
  const right = test.filter((a) => a.correct).length
  const { estimate } = estimateLevel(content, test)
  const start = startAfter(content, estimate)
  const chapter = start ? chapterOf(content, start) : undefined
  /* Every level of the course is held: nothing is above it. */
  const bank = estimate && chapter?.level === estimate ? content.assessments?.find((a) => a.level === estimate) : undefined
  const intro = introOf(content)
  const ratio = right / test.length
  usePlace(intro.place)
  return (
    <main>
      <Stage place={intro.place} look={intro.look} mood={ratio < 0.4 ? 'smile' : 'grin'} bubble={cheerOf(content, 'cheers', ratio)} />
      <div className="page">
        <p className="ep">{plural(right, 'réponse juste', 'réponses justes')} sur {test.length}</p>
        <Title>{estimate ? `Niveau estimé\u00a0: ${estimate}` : ratio < 0.4 ? 'Vous partez des bases' : 'Test terminé'}</Title>
        <Level content={content} test={test} />
        {bank && <p>Le cours s’arrête pour l’instant à ce niveau. Vous pouvez le reprendre depuis son début, ou vérifier que vous en avez retenu l’essentiel.</p>}
        <button
          type="button"
          className="primary"
          onClick={() => {
            app.follow(course.id, start ? { start, chapter: chapter!.id } : {})
            const parts = app.next(content, { start, chapter: chapter?.id, focus: app.profile.focus[course.id] })
            if (chapter && parts.length) app.begin(content, parts)
            else go('')
          }}
        >
          <span>{chapter ? 'Commencer ici' : 'Continuer'}</span>
          {chapter && <small>Épisode {episodeOf(content, chapter).number}</small>}
        </button>
        {bank && <a className="secondary" href={`#level/${course.id}/${bank.level}`}>{assessmentName(bank.level)}</a>}
        <h2>Vos réponses</h2>
        <p className="muted">Touchez une réponse pour comprendre.</p>
        <Answers content={content} app={app} test={test} />
        <a className="link" href={app.active ? '#progress' : '#where'}>{app.active ? 'Choisir plus tard' : 'Choisir un autre niveau'}</a>
      </div>
    </main>
  )
}

/** Address: `result/<course>`. The last test stays readable. */
export function LastResult({ id, app }: { id: string; app: AppState }) {
  const content = contentOf(id)
  const test = content ? lastTest(content, app.attempts) : []
  return content && test.length ? <Result content={content} app={app} test={test} /> : <Home app={app} />
}
