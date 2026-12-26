import {
  canAssess, chapterOf, chaptersOf, chapterSteps, courseProgress, dayNumber, dayOf, estimateLevel, lastTest, masteredHistory, ratingHistory, ratingOnLine,
  type Activity, type Chapter, type CourseContent,
} from '@opentrame/progress'
import { isExercise, type Course } from '@opentrame/schema'
import { Legend, MiniLine, Portrait, ProgressLine, Stage } from '@opentrame/ui'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { contentOf, courses, go, type AppState } from './app.ts'
import { Welcome } from './onboarding.tsx'
import { episodeOf, introOf, nextOf, pitchOf, sceneIn } from './staging.ts'
import { explain, plural, shortDate, sourceOf } from './words.ts'

export function Title({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    scrollTo(0, 0)
    ref.current?.focus({ preventScroll: true })
  }, [])
  return <h1 ref={ref} tabIndex={-1}>{children}</h1>
}

/** With a single theme, there is nothing to choose. */
const FocusLink = ({ course, children }: { course: Course; children: ReactNode }) =>
  course.themes.length > 1 && <a className="link" href={`#focus/${course.id}`}>{children}</a>

const TABS = [['', 'Accueil'], ['path', 'Épisodes'], ['courses', 'Cours'], ['settings', 'Réglages']] as const
export const Tabs = ({ route }: { route: string }) => (
  <nav className="tabs" aria-label="Navigation">
    {TABS.map(([to, name]) => (
      <a key={to} href={`#${to}`} aria-current={route === to ? 'page' : undefined}>
        {name}
      </a>
    ))}
  </nav>
)

/** How far a course is, from the answers and from the ratings typed by the learner. */
function summary(content: CourseContent, app: AppState) {
  const { course } = content
  const progress = [...courseProgress(content, app.attempts).values()]
  const n = (state: string) => progress.filter((p) => p.state === state).length
  const [mastered, fragile, unseen, total] = [n('mastered'), n('fragile'), n('unseen'), progress.length]
  const skills =
    mastered > 0
      ? `${plural(mastered, 'notion acquise', 'notions acquises')} sur ${total}`
      : fragile > 0
        ? `${plural(fragile, 'notion commencée', 'notions commencées')} sur ${total}`
        : plural(total, 'notion')
  const base = { skills, started: fragile + mastered > 0 }
  const rating = course.metric === 'rating' ? ratingHistory(app.profile.ratings, course.id).at(-1) : undefined
  /* The large line and the small one use the same measure. */
  if (rating && course.metric === 'rating') {
    const { start, target } = course.rating
    return {
      ...base,
      rating,
      reached: rating.value >= target,
      title: `${rating.value} Elo`,
      line: { mastered: ratingOnLine(rating.value, course.rating), fragile: 0, unseen: 0, total: target - start },
    }
  }
  return { ...base, rating: undefined, reached: false, title: skills, line: { mastered, fragile, unseen, total } }
}

interface LineData { mastered: number; fragile: number; unseen: number; total: number }

/** The line from the first day to the goal. `days` gives the value at the end of each day with answers. `unseen` leaves out what the goal itself stands for. */
function Line({ days, line, goal, today, unseen = line.unseen }: { days: { day: string; value: number }[]; line: LineData; goal: string; today: string; unseen?: number }) {
  const [first] = days
  const span = first ? dayNumber(today) - dayNumber(first.day) : 0
  const history =
    !first || span <= 0
      ? first ? [{ time: 1, value: line.mastered }] : []
      : [
          ...days.map((d) => ({ time: (dayNumber(d.day) - dayNumber(first.day)) / span, value: d.value })).filter((d) => d.time < 1),
          { time: 1, value: line.mastered },
        ]
  return (
    <ProgressLine
      history={history}
      remaining={[...Array<'fragile'>(line.fragile).fill('fragile'), ...Array<'unseen'>(unseen).fill('unseen')]}
      total={line.total}
      from={first ? shortDate(first.day) : null}
      goal={goal}
    />
  )
}

function CourseLine({ content, app }: { content: CourseContent; app: AppState }) {
  const { course } = content
  const { rating, line } = summary(content, app)
  const days = useMemo(
    () =>
      rating && course.metric === 'rating'
        ? ratingHistory(app.profile.ratings, course.id).map((r) => ({ day: dayOf(r.at), value: ratingOnLine(r.value, course.rating) }))
        : masteredHistory(content, app.attempts).map((d) => ({ day: d.day, value: d.mastered })),
    [content, course, rating, app.attempts, app.profile.ratings],
  )
  /* A level such as an Elo is not shown at the end of a line that counts skills. */
  return <Line days={days} line={line} today={app.day} goal={course.metric === 'rating' && !rating ? plural(line.total, 'notion') : course.goal} />
}

const lessonTitle = ({ lessons }: CourseContent, id: string) => lessons.find((l) => l.id === id)!.title

export function chapterSummary(content: CourseContent, app: AppState, chapter: Chapter) {
  const steps = chapterSteps(content, app.attempts, chapter)
  const n = (state: string) => steps.filter((s) => s.state === state).length
  const line: LineData = { mastered: n('mastered'), fragile: n('fragile'), unseen: n('unseen'), total: steps.length }
  const done = line.total - line.unseen
  return {
    steps,
    /** The first lesson still to do. */
    next: steps.find((s) => s.state === 'unseen')?.lessonId,
    line,
    done,
    status: done === 0 ? plural(line.total, 'leçon') : done === line.total ? '✓ Toutes les leçons sont faites' : `${plural(done, 'leçon faite', 'leçons faites')} sur ${line.total}`,
  }
}

export const exercisesIn = (content: CourseContent, parts: Activity[]) =>
  parts.flatMap((p) => p.steps).filter(({ lessonId, stepId }) => {
    const step = content.lessons.find((l) => l.id === lessonId)?.steps.find((s) => s.id === stepId)
    return step && isExercise(step)
  }).length

/** What the session contains, then why. */
function Programme({ content, app, parts }: { content: CourseContent; app: AppState; parts: Activity[] }) {
  const main = parts.at(-1)!
  const reviews = parts.filter((p) => p.reason.kind === 'due')
  const count = plural(exercisesIn(content, reviews), 'question')
  const titleOf = (id: string) => content.course.skills.find((s) => s.id === id)?.title ?? ''
  return (
    <p className="why">
      <b>Au programme{'\u00a0'}:</b>{' '}
      {main.reason.kind === 'due' ? (
        <>{count} à revoir. {explain(main.reason, app.day, titleOf)}</>
      ) : (
        <>{reviews.length > 0 && `${count} à revoir, puis `}«{'\u00a0'}{lessonTitle(content, main.steps[0]!.lessonId)}{'\u00a0'}». {explain(main.reason, app.day, titleOf)}</>
      )}
    </p>
  )
}

/** The scene that is waiting: the next dialogue of the episode, or its first image. */
function waiting(content: CourseContent, app: AppState, chapter: Chapter) {
  const { steps } = chapterSummary(content, app, chapter)
  const talks = steps.filter((s) => sceneIn(content, [s.lessonId]))
  const done = talks.findLast((s) => s.state !== 'unseen')
  const left = talks.filter((s) => s.state === 'unseen').map((s) => s.lessonId)
  const episode = episodeOf(content, chapter)
  return { episode, scene: sceneIn(content, left) ?? episode, text: (left.length && done && nextOf(content, done.lessonId)) || episode.text }
}

export function Home({ app }: { app: AppState }) {
  const content = app.active
  if (!content) return <Welcome app={app} />
  const { course } = content
  const parts = app.next(content)
  const main = parts.at(-1)
  const chapter = chapterOf(content, main?.skillId ?? course.skills[0]!.id)!
  const { episode, scene, text } = waiting(content, app, chapter)
  const { line, status } = chapterSummary(content, app, chapter)
  const s = summary(content, app)
  const others = app.followed.filter((c) => c !== content)
  return (
    <main key={course.id}>
      <Stage {...scene} />
      <div className="page">
        <p className="ep">{app.followed.length > 1 && `${course.title} · `}Épisode {episode.number}</p>
        <Title key={episode.title}>{episode.title}</Title>
        {text && <p>{text}</p>}
        <p className="steps"><MiniLine {...line} /><span>{status}</span></p>
        {main && (
          <>
            <button type="button" className="primary" onClick={() => app.begin(content, parts)}>
              <span>{main.type === 'lesson' ? (s.started ? 'Continuer' : 'Commencer') : main.reason.kind === 'due' ? 'Réviser' : 'S’entraîner'}</span>
              <small>{plural(exercisesIn(content, parts), 'exercice')}</small>
            </button>
            <Programme content={content} app={app} parts={parts} />
          </>
        )}
        <ul className="rows">
          <LevelRow content={content} app={app} />
          {course.metric === 'rating' && (
            <li>
              <a href={`#rating/${course.id}`}>
                <span>
                  <b>{s.rating ? s.title : 'Mon Elo'}</b>
                  <small>{s.rating ? `${s.reached ? 'Objectif atteint' : `Objectif : ${course.goal}`}. ${sourceOf(s.rating)}, ${shortDate(dayOf(s.rating.at))}` : 'Pour suivre votre niveau'}</small>
                </span>
                <u>{s.rating ? 'Changer' : 'Saisir'}</u>
              </a>
            </li>
          )}
          {others.map((c) => (
            <li key={c.course.id}>
              <button type="button" onClick={() => { app.show(c.course.id); scrollTo(0, 0) }}>
                <Portrait look={introOf(c).look} />
                <span><b>{c.course.title}</b><small>{summary(c, app).title}</small></span>
                <u>Ouvrir</u>
              </button>
            </li>
          ))}
        </ul>
        {app.followed.length === 1 && courses.length > 1 && <a className="link" href="#courses">Ajouter un cours</a>}
      </div>
    </main>
  )
}

/** The level found by the last quick test, with a way back to its answers. */
function LevelRow({ content, app }: { content: CourseContent; app: AppState }) {
  const { course } = content
  const test = lastTest(app.attempts, course.id)
  const { levels, estimate } = estimateLevel(content, test)
  if (!test.length && !(levels.length && course.skills.some((k) => canAssess(content, k.id)))) return null
  return (
    <li>
      <a href={test.length ? `#result/${course.id}` : `#test/${course.id}`}>
        <span>
          <b>{estimate ? `Niveau estimé\u00a0: ${estimate}` : test.length ? 'Mon dernier test' : 'Quel est mon niveau\u00a0?'}</b>
          <small>{test.length ? `${plural(test.filter((a) => a.correct).length, 'réponse juste', 'réponses justes')} sur ${test.length}, ${shortDate(dayOf(test[0]!.at))}` : 'Dix questions au plus pour vous situer'}</small>
        </span>
        <u>{test.length ? 'Voir' : 'Tester'}</u>
      </a>
    </li>
  )
}

/** A course to discover, as a banner: a face, what it is for, and for whom. The whole banner can be touched. */
export const CourseCards = ({ list }: { list: CourseContent[] }) => (
  <ul className="cards">
    {list.map((content) => {
      const { course } = content
      const { place, look } = introOf(content)
      const { gain, level } = pitchOf(content)
      return (
        <li key={course.id}>
          <a className="card" href={`#start/${course.id}`}>
            <Stage place={place} look={look} />
            <span className="about">
              <b>{course.title}</b>
              <span>{gain ? `Pour ${gain}.` : course.description}</span>
              {level && <small>{level}</small>}
              <span className="go">Choisir</span>
            </span>
          </a>
        </li>
      )
    })}
  </ul>
)

/** One touch starts the story. Other choices stay below, for those who have a need or some knowledge. */
export function StartPoint({ id, app }: { id: string; app: AppState }) {
  const content = contentOf(id)
  if (!content) return <Home app={app} />
  const { course } = content
  const [first, ...others] = chaptersOf(content)
  const { text, ...scene } = introOf(content)
  const { gain } = pitchOf(content)
  const start = (chapter?: Chapter) => {
    const choices = chapter ? { start: chapter.skills[0]!, chapter: chapter.id } : { start: first!.skills[0]! }
    app.follow(id, choices)
    app.begin(content, app.next(content, choices))
  }
  return (
    <main>
      <Stage {...scene} />
      <div className="page">
        <Title>{course.title}</Title>
        {gain && <p>Vous allez apprendre à {gain}.</p>}
        <p>{text}</p>
        <p className="muted">
          {plural(others.length + 1, 'épisode')} et {plural(content.lessons.length, 'leçon')}. Ce que vous avez appris revient les jours suivants, jusqu’à ce que ce soit acquis.
        </p>
        <div className="stack">
          <button type="button" className="primary" onClick={() => start()}>
            <span>Commencer au début</span>
            <small>Épisode 1</small>
          </button>
          {course.skills.some((s) => canAssess(content, s.id)) && (
            <a className="secondary" href={`#test/${id}`}>
              <span>J’ai déjà des bases</span>
              <small>Test rapide</small>
            </a>
          )}
        </div>
        <a className="link" href={app.followed.length ? '#courses' : '#welcome'}>Retour</a>
        <h2>Ou choisissez un épisode</h2>
        <ul className="rows">
          {others.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => start(c)}>
                <Portrait look={episodeOf(content, c).look} />
                <span><b>{c.title}</b><small>{plural(chapterSteps(content, [], c).length, 'leçon')}</small></span>
                <u>Choisir</u>
              </button>
            </li>
          ))}
        </ul>
        <p className="muted">Vous pourrez changer d’épisode quand vous voulez.</p>
      </div>
    </main>
  )
}

export function Path({ app }: { app: AppState }) {
  const content = app.active
  if (!content) return <Welcome app={app} />
  const { course } = content
  const s = summary(content, app)
  const chapters = chaptersOf(content)
  const now = app.next(content).at(-1)
  const list = (all: Chapter[]) => (
    <ul className="posters">
      {all.map((c) => {
        const { done, line, status } = chapterSummary(content, app, c)
        const episode = episodeOf(content, c)
        const current = now && c.skills.includes(now.skillId)
        return (
          <li key={c.id}>
            <a href={`#chapter/${course.id}/${c.id}`} className={current ? 'current' : done ? 'begun' : undefined}>
              <span className="number">{episode.number}</span>
              <Portrait look={episode.look} />
              <b>{episode.title}</b>
              {episode.title !== c.title && <span>{c.title}</span>}
              <small>{done === line.total ? '✓ Terminé' : `${current ? 'En ce moment. ' : ''}${status}`}</small>
            </a>
          </li>
        )
      })}
    </ul>
  )
  const more = chapters.filter((c) => !c.main)
  return (
    <main className="page">
      <Title>Épisodes</Title>
      {app.followed.length > 1 && (
        <label className="choice">
          Cours affiché
          <select value={course.id} onChange={(e) => app.show(e.target.value)}>
            {app.followed.map((c) => (
              <option key={c.course.id} value={c.course.id}>{c.course.title}</option>
            ))}
          </select>
        </label>
      )}
      {list(chapters.filter((c) => c.main))}
      {more.length > 0 && <h2>Pour aller plus loin</h2>}
      {more.length > 0 && list(more)}
      <h2>Votre progression</h2>
      <p>{s.rating ? `${s.title}, ${sourceOf(s.rating)}` : s.skills}</p>
      <CourseLine content={content} app={app} />
      <Legend />
      <ul className="rows"><LevelRow content={content} app={app} /></ul>
      <div className="links">
        <FocusLink course={course}>Choisir mes priorités</FocusLink>
        {course.skills.some((k) => canAssess(content, k.id)) && <a className="link" href={`#test/${course.id}`}>{s.started ? 'Refaire un test rapide' : 'Faire un test rapide'}</a>}
        {course.metric === 'rating' && <a className="link" href={`#rating/${course.id}`}>{s.rating ? 'Mettre à jour mon Elo' : 'Saisir mon Elo'}</a>}
      </div>
    </main>
  )
}

export function Courses({ app }: { app: AppState }) {
  const [message, setMessage] = useState('')
  const rest = courses.filter((c) => !app.followed.includes(c))
  const known = rest.filter((c) => summary(c, app).started)
  const fresh = rest.filter((c) => !known.includes(c))
  return (
    <main className="page">
      <Title>Cours</Title>
      <p role="status" className="status">{message}</p>
      {app.followed.length > 0 && (
        <>
          <h2>Vous suivez</h2>
          <ul className="rows">
            {app.followed.map((c) => (
              <li key={c.course.id}>
                <span><b>{c.course.title}</b><small>{summary(c, app).title}</small></span>
                <button type="button" className="secondary small" aria-label={`Arrêter : ${c.course.title}`} onClick={() => { app.stop(c.course.id); setMessage(`${c.course.title} : cours arrêté, progression gardée.`) }}>
                  Arrêter
                </button>
              </li>
            ))}
          </ul>
          <p className="muted">Si vous arrêtez un cours, votre progression reste.</p>
        </>
      )}
      {known.length > 0 && (
        <>
          <h2>Déjà commencés</h2>
          <ul className="rows">
            {known.map((c) => (
              <li key={c.course.id}>
                <span><b>{c.course.title}</b><small>Progression gardée : {summary(c, app).title}</small></span>
                <button type="button" className="secondary small" aria-label={`Reprendre : ${c.course.title}`} onClick={() => { app.follow(c.course.id); go('') }}>
                  Reprendre
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {fresh.length > 0 && (
        <>
          <h2>{app.followed.length + known.length ? 'Ajouter un cours' : 'Tous les cours'}</h2>
          <CourseCards list={fresh} />
        </>
      )}
    </main>
  )
}
