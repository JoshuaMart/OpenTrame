import { chapterOf, estimateLevel, lastTest, lessonActivity, placementResult, type Attempt, type CourseContent } from '@opentrame/progress'
import { Stage } from '@opentrame/ui'
import { contentOf, go, type AppState } from './app.ts'
import { correctionOf } from './correction.ts'
import { Home, Title } from './screens.tsx'
import { cheerOf, episodeOf, introOf, measureOf } from './staging.ts'
import { plural } from './words.ts'

/** What the test says about the level, and what it does not say. */
function Level({ content, test }: { content: CourseContent; test: Attempt[] }) {
  const { levels, estimate } = estimateLevel(content, test)
  if (!levels.length) return <p>Ce test compte vos réponses. Il ne donne pas de niveau{content.course.metric === 'rating' && ' ni d’Elo'}.</p>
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
          ? above && (above.verdict === 'work' ? `Le niveau ${above.level} est encore à travailler. ` : `Le niveau ${above.level} n’a pas été assez testé : vous êtes peut-être un peu au-dessus. `)
          : test.length < 4 ? 'Il faut plus de réponses pour estimer un niveau. ' : 'Les bases sont encore à travailler : c’est le bon moment pour commencer. '}
        <span className="muted">C’est une estimation{measureOf(content) && ` ${measureOf(content)}`}, sur {plural(test.length, 'question')}. Les niveaux du cours n’ont pas encore été relus par un professeur.</span>
      </p>
    </>
  )
}

function Answers({ content, app, test }: { content: CourseContent; app: AppState; test: Attempt[] }) {
  const { course, lessons } = content
  const list = test.flatMap((a) => {
    const step = lessons.find((l) => l.id === a.lessonId)?.steps.find((s) => s.id === a.stepId)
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
              <i className={a.correct ? 'right' : 'wrong'}><span aria-hidden="true">{a.correct ? '✓' : '✕'}</span><span className="hidden">{a.correct ? 'Juste' : 'Faux'}</span></i>
              <span lang={c.sentence && lang(c.foreign)}>{c.sentence ?? c.question}</span>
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
  const { start } = placementResult(content, test)
  const chapter = start ? chapterOf(content, start) : undefined
  const intro = introOf(content)
  const ratio = right / test.length
  return (
    <main>
      <Stage place={intro.place} look={intro.look} mood={ratio < 0.4 ? 'smile' : 'grin'} bubble={cheerOf(content, 'cheers', ratio)} />
      <div className="page">
        <p className="ep">{plural(right, 'réponse juste', 'réponses justes')} sur {test.length}</p>
        <Title>{estimate ? `Niveau estimé\u00a0: ${estimate}` : ratio < 0.4 ? 'Vous partez des bases' : 'Test terminé'}</Title>
        <Level content={content} test={test} />
        <button
          type="button"
          className="primary"
          onClick={() => {
            app.follow(course.id, start ? { start } : {})
            const parts = app.next(content, { start: start ?? undefined, focus: app.profile.focus[course.id] })
            if (chapter && parts.length) app.begin(content, parts)
            else go('')
          }}
        >
          <span>{chapter ? 'Commencer ici' : 'Continuer'}</span>
          {chapter && <small>{episodeOf(content, chapter).title}</small>}
        </button>
        <h2>Vos réponses</h2>
        <p className="muted">Touchez une réponse pour voir l’explication.</p>
        <Answers content={content} app={app} test={test} />
        <a className="link" href={app.followed.includes(content) ? '#' : `#start/${course.id}`}>Choisir plus tard</a>
      </div>
    </main>
  )
}

/** Address: `result/<course>`. The last test stays readable. */
export function LastResult({ id, app }: { id: string; app: AppState }) {
  const content = contentOf(id)
  const test = lastTest(app.attempts, id)
  return content && test.length ? <Result content={content} app={app} test={test} /> : <Home app={app} />
}
