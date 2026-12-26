import {
  canAssess, chapterOf, chaptersOf, chapterSteps, courseProgress, dayNumber, dayOf, masteredHistory, ratingHistory, ratingOnLine,
  type Activity, type Chapter, type ChapterStep, type CourseContent,
} from '@opentrame/progress'
import { isExercise } from '@opentrame/schema'
import { Portrait, ProgressLine, Stage } from '@opentrame/ui'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { contentOf, courses, go, type AppState } from './app.ts'
import { Welcome } from './onboarding.tsx'
import { episodeOf, introOf, nextOf, pitchOf, sceneIn } from './staging.ts'
import { explain, plural, shortDate } from './words.ts'

export function Title({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    scrollTo(0, 0)
    ref.current?.focus({ preventScroll: true })
  }, [])
  return <h1 ref={ref} tabIndex={-1}>{children}</h1>
}

/** One role per tab: what to do, what is known, what can be learnt, how the app behaves. */
const TABS = [
  ['', 'Apprendre', 'M5 19c6 0 2-7 7-7s1-7 7-7M5 19h.01M19 5h.01'],
  ['progress', 'Progression', 'M5 20v-6M12 20V9M19 20V4'],
  ['courses', 'Cours', 'M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14'],
  ['settings', 'Réglages', 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4v6M8 14v6'],
] as const
export const Tabs = ({ route }: { route: string }) => (
  <nav className="tabs" aria-label="Navigation">
    {TABS.map(([to, name, icon]) => (
      <a key={to} href={`#${to}`} aria-current={route === to ? 'page' : undefined}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d={icon} /></svg>
        {name}
      </a>
    ))}
  </nav>
)

/** Which course is shown, and the only way to change it. */
export const CourseHeader = ({ content }: { content: CourseContent }) => (
  <p className="course">
    <Portrait look={introOf(content).look} />
    <b>{content.course.title}</b>
    <a className="link" href="#courses">Changer<span className="hidden"> de cours</span></a>
  </p>
)

/** How far a course is, from the answers and from the ratings typed by the learner. */
export function summary(content: CourseContent, app: AppState) {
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

export function CourseLine({ content, app }: { content: CourseContent; app: AppState }) {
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

/** These reasons only repeat what the path already shows. */
const OBVIOUS: ReadonlySet<string> = new Set(['next', 'nextLesson', 'start', 'chosen'])

/** What the session contains, then why when it is not simply the next lesson. */
function programme(content: CourseContent, app: AppState, parts: Activity[]): string {
  const { reason } = parts.at(-1)!
  const reviews = parts.filter((p) => p.reason.kind === 'due')
  const count = `${plural(exercisesIn(content, reviews), 'question')} à revoir`
  const why = OBVIOUS.has(reason.kind) ? '' : explain(reason, app.day, (id) => content.course.skills.find((s) => s.id === id)?.title ?? '')
  const what = reason.kind === 'due' ? `${count}.` : reviews.length ? `D’abord ${count}, puis la leçon.` : ''
  return [what, why].filter(Boolean).join(' ')
}

/** Lessons of an episode: done, the one to do now, and the others. */
export const Steps = ({ steps, now }: { steps: ChapterStep[]; now?: string | undefined }) => (
  <span className="segments" aria-hidden="true">
    {steps.map((s) => <i key={s.lessonId} className={s.lessonId === now ? 'now' : s.state !== 'unseen' ? 'done' : undefined} />)}
  </span>
)

/** The scene that is waiting: the next dialogue of the episode, or its first image. */
function waiting(content: CourseContent, app: AppState, chapter: Chapter) {
  const { steps } = chapterSummary(content, app, chapter)
  const talks = steps.filter((s) => sceneIn(content, [s.lessonId]))
  const done = talks.findLast((s) => s.state !== 'unseen')
  const left = talks.filter((s) => s.state === 'unseen').map((s) => s.lessonId)
  const episode = episodeOf(content, chapter)
  return { episode, scene: sceneIn(content, left) ?? episode, text: (left.length && done && nextOf(content, done.lessonId)) || episode.text }
}

/** Where the learner is in the whole course, what to do now, then the path. */
export function Home({ app }: { app: AppState }) {
  const content = app.active
  if (!content) return <Welcome app={app} />
  const { course } = content
  const parts = app.next(content)
  const main = parts.at(-1)
  const chapters = chaptersOf(content)
  const chapter = chapterOf(content, main?.skillId ?? course.skills[0]!.id)!
  const { episode, scene, text } = waiting(content, app, chapter)
  const { steps } = chapterSummary(content, app, chapter)
  const all = chapters.map((c) => ({ chapter: c, episode: episodeOf(content, c), ...chapterSummary(content, app, c) }))
  const done = all.reduce((n, c) => n + c.done, 0)
  const total = all.reduce((n, c) => n + c.line.total, 0)
  const lessonId = main?.type === 'lesson' ? main.steps[0]!.lessonId : undefined
  const details = main ? programme(content, app, parts) : ''
  const trail = (list: typeof all) => (
    <ol className="trail">
      {list.map((c) => {
        const here = c.chapter.id === chapter.id && done < total
        const finished = c.done === c.line.total
        return (
          <li key={c.chapter.id} className={here ? 'here' : finished ? 'finished' : undefined}>
            <a href={`#chapter/${course.id}/${c.chapter.id}`} aria-current={here ? 'step' : undefined}>
              <span className="face"><Portrait look={c.episode.look} />{finished && <i aria-hidden="true">✓</i>}</span>
              <span>
                {here && <em>Vous êtes ici</em>}
                <b>{c.episode.number}. {c.episode.title}</b>
                {c.episode.title !== c.chapter.title && <span>{c.chapter.title}</span>}
                <small>{finished ? 'Terminé' : c.done ? `${c.done} sur ${plural(c.line.total, 'leçon')}` : plural(c.line.total, 'leçon')}</small>
              </span>
            </a>
          </li>
        )
      })}
    </ol>
  )
  const more = all.filter((c) => !c.chapter.main)
  return (
    <main className="page" key={course.id}>
      <CourseHeader content={content} />
      <div className="overall">
        <progress max={total} value={done} aria-label="Leçons faites" />
        <p>{plural(done, 'leçon faite', 'leçons faites')} sur {total}</p>
      </div>
      {main && (
        <section className="now">
          <Stage small {...scene} />
          <div>
            <p className="ep">Épisode {episode.number} sur {chapters.length} · {episode.title}</p>
            <Title key={main.steps[0]!.lessonId}>{lessonId ? lessonTitle(content, lessonId) : main.reason.kind === 'due' ? 'Révision du jour' : 'Un peu d’entraînement'}</Title>
            {lessonId && (
              <p className="place"><Steps steps={steps} now={lessonId} />Leçon {steps.findIndex((s) => s.lessonId === lessonId) + 1} sur {steps.length}</p>
            )}
            {lessonId && text && <p>{text}</p>}
            {details && <p className="muted">{details}</p>}
            <button type="button" className="primary" onClick={() => app.begin(content, parts)}>
              <span>{lessonId ? (done || main.reason.kind === 'unfinished' ? 'Continuer' : 'Commencer') : main.reason.kind === 'due' ? 'Réviser' : 'S’entraîner'}</span>
              <small>{plural(exercisesIn(content, parts), 'exercice')}</small>
            </button>
          </div>
        </section>
      )}
      <h2>Votre parcours</h2>
      {trail(all.filter((c) => c.chapter.main))}
      {more.length > 0 && <h2>Pour aller plus loin</h2>}
      {more.length > 0 && trail(more)}
      {course.themes.length > 1 && <a className="link" href={`#focus/${course.id}`}>Travailler un thème en priorité</a>}
    </main>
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

/** The only place where a course is opened, added or stopped. */
export function Courses({ app }: { app: AppState }) {
  const [message, setMessage] = useState('')
  const rest = courses.filter((c) => !app.followed.includes(c))
  const known = rest.filter((c) => summary(c, app).started)
  const fresh = rest.filter((c) => !known.includes(c))
  /** Same words as on the learning screen. */
  const where = (content: CourseContent) => {
    const all = chaptersOf(content).map((c) => chapterSummary(content, app, c))
    const done = all.reduce((n, c) => n + c.done, 0)
    const total = all.reduce((n, c) => n + c.line.total, 0)
    return done ? `${plural(done, 'leçon faite', 'leçons faites')} sur ${total}` : `Pas encore commencé, ${plural(total, 'leçon')}`
  }
  const list = (all: CourseContent[], open: (c: CourseContent) => void, word: (c: CourseContent) => string) => (
    <ul className="rows">
      {all.map((c) => (
        <li key={c.course.id}>
          <button type="button" onClick={() => open(c)}>
            <Portrait look={introOf(c).look} />
            <span><b>{c.course.title}</b><small>{where(c)}</small></span>
            <u>{word(c)}</u>
          </button>
        </li>
      ))}
    </ul>
  )
  return (
    <main className="page">
      <Title>Cours</Title>
      <p role="status" className="status">{message}</p>
      {app.followed.length > 0 && <h2>Vos cours</h2>}
      {list(app.followed, (c) => { app.show(c.course.id); go('') }, (c) => (c === app.active ? 'Continuer' : 'Ouvrir'))}
      {known.length > 0 && <h2>En pause</h2>}
      {list(known, (c) => { app.follow(c.course.id); go('') }, () => 'Reprendre')}
      {fresh.length > 0 && (
        <>
          <h2>{app.followed.length + known.length ? 'Ajouter un cours' : 'Tous les cours'}</h2>
          <CourseCards list={fresh} />
        </>
      )}
      {app.followed.length > 0 && (
        <details className="pause">
          <summary>Mettre un cours en pause</summary>
          <p>Il quitte vos cours, mais votre progression reste. Vous le reprendrez quand vous voudrez.</p>
          {app.followed.map((c) => (
            <button key={c.course.id} type="button" className="secondary" onClick={() => { app.stop(c.course.id); setMessage(`${c.course.title} est en pause. Votre progression est gardée.`) }}>
              Mettre en pause : {c.course.title}
            </button>
          ))}
        </details>
      )}
    </main>
  )
}
