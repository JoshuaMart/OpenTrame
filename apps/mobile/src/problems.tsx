import { problemStep, successFact } from '@opentrame/chess'
import { chapterOf, lessonActivity, lessonsOf, nextProblem, openProblems, ratingHistory, returningProblems, SERIES, SHIFT, stuckSkills, type CourseContent, type Pick } from '@opentrame/progress'
import type { Problem } from '@opentrame/schema'
import { ChessPosition, Icon, Stage, StepView } from '@opentrame/ui'
import { useMemo, useState } from 'react'
import { contentOf, type AppState } from './app.ts'
import { Home, Title, usePlace } from './screens.tsx'
import { cheerOf, introOf, stagingOf } from './staging.ts'
import { plural } from './words.ts'

/** Never a number: the estimate only chooses, it does not grade. */
const KINDS: Record<Pick['kind'], string> = {
  easy: 'Facile',
  level: 'À votre niveau',
  challenge: 'Défi. Plus dur : le rater est normal',
  again: 'Déjà vu, à reprendre',
}

const ratingOf = (content: CourseContent, app: AppState) => ratingHistory(app.profile.ratings, content.course.id).at(-1)?.value

/** Under the lesson of the day, and optional. Hidden until enough lessons were done. */
export function ProblemsRow({ content, app }: { content: CourseContent; app: AppState }) {
  if (openProblems(content, app.attempts).length < SERIES) return null
  const again = returningProblems(content, app.attempts, app.day).length
  return (
    <ul className="rows extra-work">
      <li>
        <a href={`#problems/${content.course.id}`}>
          <span className="spot"><Icon name="focus" /></span>
          <span><b>Problèmes</b><small>{again ? `${plural(again, 'problème')} à reprendre, et des nouveaux` : `${SERIES} positions à trouver seul, si vous voulez`}</small></span>
          <Icon name="next" />
        </a>
      </li>
    </ul>
  )
}

interface Done {
  problem: Problem
  right: boolean
}

/** Address: `problems/<course>`. One series, chosen as it goes. */
export function Problems({ id, app }: { id: string; app: AppState }) {
  const content = contentOf(id)
  const [series, setSeries] = useState(0)
  usePlace(content ? introOf(content).place : null)
  if (!content || openProblems(content, app.attempts).length < SERIES) return <Home app={app} />
  return <Series key={series} content={content} app={app} again={() => setSeries(series + 1)} />
}

function Series({ content, app, again }: { content: CourseContent; app: AppState; again: () => void }) {
  const { course } = content
  const [done, setDone] = useState<Done[]>([])
  const [passed, setPassed] = useState<string[]>([])
  const [shift, setShift] = useState(0)
  const choose = (now: { done: Done[]; passed: string[]; shift: number }) => nextProblem(content, app.attempts, app.day, { ...now, rating: ratingOf(content, app) })
  const [pick, setPick] = useState(() => choose({ done, passed, shift }))
  /** Result of the first try. With help, it is not right: it comes back tomorrow. Null: not answered yet. */
  const [right, setRight] = useState<boolean | null>(null)
  const step = useMemo(() => pick && problemStep(pick.problem), [pick])
  if (!pick || !step) return <Finished content={content} app={app} done={done} again={again} />

  const { problem, kind } = pick
  /** Another problem, without an answer: asking for something easier is not a mistake. */
  const move = (by: number) => {
    const now = { done, passed: [...passed, problem.id], shift: shift + by }
    const other = choose(now)
    if (!other) return
    setPassed(now.passed)
    setShift(now.shift)
    setPick(other)
  }
  return (
    <main className="page doing">
      <div className="bar">
        <a className="back" href="#"><Icon name="close" />Quitter</a>
        <span className="where"><span className="hidden">Problème </span>{done.length + 1} sur {SERIES}</span>
      </div>
      <progress className="session" max={SERIES} value={done.length} aria-hidden="true" />
      <p className="ep">{KINDS[kind]}</p>
      <Title key={`${problem.id}-title`}>Problème {done.length + 1}</Title>
      <StepView
        key={problem.id}
        step={step}
        lang={undefined}
        staging={stagingOf(content, chapterOf(content, problem.skill)!, 'problem', problem.id)}
        nextLabel={done.length === SERIES - 1 ? 'Terminer' : 'Continuer'}
        onAnswer={(a) => {
          if (right === null) setRight(a.correct && !a.assisted)
          app.record({ ...a, courseId: course.id, skillId: problem.skill, lessonId: 'problem', stepId: problem.id, source: 'problem', difficulty: problem.difficulty })
        }}
        onNext={() => {
          const all = [...done, { problem, right: right ?? false }]
          setDone(all)
          setRight(null)
          setPick(choose({ done: all, passed, shift }))
        }}
      />
      {right === null && (
        <p className="tune">
          <button type="button" className="link" onClick={() => move(-SHIFT)}>Plus facile</button>
          <button type="button" className="link" onClick={() => move(SHIFT)}>Plus difficile</button>
        </p>
      )}
    </main>
  )
}

/** What to remember, not a score. */
function Finished({ content, app, done, again }: { content: CourseContent; app: AppState; done: Done[]; again: () => void }) {
  const { course } = content
  const missed = done.filter((d) => !d.right).map((d) => d.problem)
  const intro = introOf(content)
  const titleOf = (skill: string) => course.skills.find((s) => s.id === skill)!.title
  /* Only a skill met in this series: advice about another one would come from nowhere. */
  const stuck = stuckSkills(content, app.attempts).find((s) => missed.some((p) => p.skill === s))
  const lesson = stuck && lessonsOf(content, stuck)[0]
  return (
    <main>
      <Stage place={intro.place} look={intro.look} mood={missed.length > SERIES / 2 ? 'smile' : 'grin'} bubble={done.length ? cheerOf(content, 'ends', 1 - missed.length / done.length) : null} />
      <div className="page">
        <p className="ep">Problèmes</p>
        <Title>Série terminée</Title>
        {missed.length ? (
          <>
            <p>{missed.length > 1 ? `${missed.length} problèmes reviendront` : 'Un problème reviendra'} demain, puis encore une fois quelques jours plus tard. Regardez d’abord ce qu’il fallait voir.</p>
            <ul className="answers recall">
              {missed.map((p) => (
                <li key={p.id}>
                  <details>
                    <summary><i className="wrong"><Icon name="review" /></i><span>Problème {done.findIndex((d) => d.problem === p) + 1}<small>{titleOf(p.skill)}</small></span><Icon name="down" /></summary>
                    <ChessPosition fen={p.fen} side={problemSide(p)} arrows={p.moves.slice(0, 1)} />
                    <p>{successFact(p)}</p>
                  </details>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>Vous avez tout trouvé. La prochaine série sera un peu plus dure.</p>
        )}
        {lesson && (
          <button type="button" className="secondary" onClick={() => app.begin(content, [lessonActivity(content, app.attempts, lesson.id)!])}>
            <span>Revoir la leçon</span>
            <small>{titleOf(stuck)}</small>
          </button>
        )}
        <div className="stack">
          <button type="button" className="primary" onClick={again}><span>Encore une série</span><Icon name="go" /></button>
          <a className="secondary" href="#">C’est tout pour aujourd’hui</a>
        </div>
      </div>
    </main>
  )
}

const problemSide = (p: Problem) => (p.fen.split(' ')[1] === 'b' ? 'b' : 'w')
