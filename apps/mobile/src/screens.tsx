import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core'
import {
  canAssess, chapterHistory, chapterOf, chaptersOf, chapterSteps, courseProgress, dayNumber, dayOf, masteredHistory, ratingHistory, ratingOnLine,
  type Activity, type Chapter, type CourseContent,
} from '@opentrame/progress'
import { isExercise, type Course } from '@opentrame/schema'
import { Legend, MiniLine, ProgressLine } from '@opentrame/ui'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { contentOf, courses, go, type AppState } from './app.ts'
import { explain, plural, shortDate, sourceOf } from './words.ts'

export const theme = ({ colors: c }: Course) =>
  ({ '--background': c.background, '--on-background': c.line, '--text-on-background': c.text, '--accent': c.lineOnWhite }) as CSSProperties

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

const TABS = [['', 'Accueil'], ['path', 'Parcours'], ['courses', 'Cours']] as const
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
    line,
    done,
    status: done === 0 ? plural(line.total, 'leçon') : done === line.total ? '✓ Toutes les leçons sont faites' : `${plural(done, 'leçon faite', 'leçons faites')} sur ${line.total}`,
  }
}

/** The clock and battery turn light while the coloured header is on screen. */
function LightStatusBar() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const set = (style: SystemBarsStyle) => void SystemBars.setStyle({ style, bar: SystemBarType.StatusBar }).catch(() => {})
    set(SystemBarsStyle.Dark)
    return () => set(SystemBarsStyle.Light)
  }, [])
  return null
}

/** The coloured header: one chapter and its line, up to its last lesson. A near goal shows each lesson done. */
export function ChapterHero({ content, app, chapter, title = chapter.title, children }: {
  content: CourseContent
  app: AppState
  chapter: Chapter
  title?: string
  children?: ReactNode
}) {
  const { line, steps, status } = chapterSummary(content, app, chapter)
  const days = useMemo(
    () => chapterHistory(content, app.attempts, chapter).map((d) => ({ day: d.day, value: d.mastered })),
    [content, app.attempts, chapter],
  )
  return (
    <section className="hero" style={theme(content.course)} key={chapter.id}>
      <LightStatusBar />
      <p className="course-name">{content.course.title}{title !== chapter.title && ` · ${chapter.title}`}</p>
      <Title key={title}>{title}</Title>
      <p>{status}</p>
      {/* The last lesson is the goal: it has no ring of its own. */}
      <Line days={days} line={line} unseen={Math.max(0, line.unseen - 1)} goal={lessonTitle(content, steps.at(-1)!.lessonId)} today={app.day} />
      <Legend />
      {children}
    </section>
  )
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

export function Home({ app }: { app: AppState }) {
  const content = app.active
  if (!content) return <Welcome app={app} />
  const { course } = content
  const parts = app.next(content)
  const main = parts.at(-1)
  const chapter = chapterOf(content, main?.skillId ?? course.skills[0]!.id)!
  const s = summary(content, app)
  const others = app.followed.filter((c) => c !== content)
  return (
    <main>
      <ChapterHero key={course.id} content={content} app={app} chapter={chapter}>
        {main && (
          <>
            <Programme content={content} app={app} parts={parts} />
            <button type="button" className="primary" onClick={() => app.begin(content, parts)}>
              <span>{main.type === 'lesson' ? (s.started ? 'Continuer' : 'Commencer') : main.reason.kind === 'due' ? 'Réviser' : 'S’entraîner'}</span>
              <small>{plural(exercisesIn(content, parts), 'exercice')}</small>
            </button>
          </>
        )}
      </ChapterHero>
      <div className="page" style={theme(course)}>
        <ul className="rows">
          <li>
            <a href="#path">
              <span><b>Tout le parcours</b><small>{s.skills}</small></span>
              {!s.rating && <span className="tint"><MiniLine {...s.line} /></span>}
              <u>Voir</u>
            </a>
          </li>
          {course.metric === 'rating' && (
            <li>
              <a href={`#rating/${course.id}`}>
                <span>
                  <b>{s.rating ? s.title : 'Mon Elo'}</b>
                  <small>{s.rating ? `${s.reached ? 'Objectif atteint' : `Objectif : ${course.goal}`}. ${sourceOf(s.rating)}, ${shortDate(dayOf(s.rating.at))}` : 'Pour suivre votre niveau'}</small>
                </span>
                {s.rating && <span className="tint"><MiniLine {...s.line} /></span>}
                <u>{s.rating ? 'Changer' : 'Saisir'}</u>
              </a>
            </li>
          )}
        </ul>
        {others.length > 0 && (
          <>
            <h2>{others.length > 1 ? 'Vos autres cours' : 'Votre autre cours'}</h2>
            <ul className="rows">
              {others.map((c) => {
                const o = summary(c, app)
                return (
                  <li key={c.course.id}>
                    <button type="button" style={theme(c.course)} onClick={() => { app.show(c.course.id); scrollTo(0, 0) }}>
                      <span>
                        <b>{c.course.title}</b>
                        <small>{o.title}</small>
                      </span>
                      <span className="tint"><MiniLine {...o.line} /></span>
                      <u>Ouvrir</u>
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        )}
        {app.followed.length === 1 && courses.length > 1 && <a className="link" href="#courses">Ajouter un cours</a>}
      </div>
    </main>
  )
}

/** A course to discover, in its own colours. The whole card can be touched. */
const CourseCards = ({ list }: { list: CourseContent[] }) => (
  <ul className="cards">
    {list.map((content) => {
      const { course } = content
      const chapters = chaptersOf(content).length
      return (
        <li key={course.id}>
          <a className="card" href={`#start/${course.id}`} style={theme(course)}>
            <b>{course.title}</b>
            <span>{course.description}</span>
            <ProgressLine history={[]} remaining={Array<'unseen'>(chapters).fill('unseen')} total={chapters} from={null} goal={null} height={92} />
            <span className="go">Choisir</span>
          </a>
        </li>
      )
    })}
  </ul>
)

function Welcome({ app }: { app: AppState }) {
  return (
    <main className="page">
      <p className="brand">OpenTrame</p>
      <Title>Que voulez-vous apprendre{'\u00a0'}?</Title>
      <p>{app.attempts.length ? 'Votre progression est gardée. Reprenez un cours quand vous voulez.' : 'Gratuit et sans compte. Vous pourrez ajouter un autre cours plus tard.'}</p>
      <CourseCards list={courses} />
      <a className="link" href="#backup">Reprendre une sauvegarde</a>
    </main>
  )
}

/** One touch starts the first lesson. Other choices stay below, for those who have a need or some knowledge. */
export function StartPoint({ id, app }: { id: string; app: AppState }) {
  const content = contentOf(id)
  if (!content) return <Home app={app} />
  const { course } = content
  const [first, ...others] = chaptersOf(content)
  const start = (chapter?: Chapter) => {
    const choices = chapter ? { start: chapter.skills[0]!, chapter: chapter.id } : { start: first!.skills[0]! }
    app.follow(id, choices)
    app.begin(content, app.next(content, choices))
  }
  return (
    <main>
      <section className="hero" style={theme(course)}>
        <LightStatusBar />
        <a className="link" href={app.followed.length ? '#courses' : '#'}>Retour</a>
        <p className="course-name">{course.title}</p>
        <Title>Par où commencer{'\u00a0'}?</Title>
        <button type="button" className="primary" onClick={() => start()}>
          <span>Depuis le début</span>
          <small>{first!.title}</small>
        </button>
        {course.skills.some((s) => canAssess(content, s.id)) && (
          <a className="secondary" href={`#test/${id}`}>
            <span>J’ai déjà des bases</span>
            <small>Test rapide</small>
          </a>
        )}
      </section>
      <div className="page" style={theme(course)}>
        <h2>Ou selon votre besoin</h2>
        <ul className="rows">
          {others.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => start(c)}>
                <span><b>{c.title}</b><small>{plural(chapterSteps(content, [], c).length, 'leçon')}</small></span>
                <u>Choisir</u>
              </button>
            </li>
          ))}
        </ul>
        <p className="muted">Vous pourrez changer à tout moment.</p>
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
    <ul className="rows">
      {all.map((c) => {
        const { line, status } = chapterSummary(content, app, c)
        return (
          <li key={c.id}>
            <a href={`#chapter/${course.id}/${c.id}`}>
              <span><b>{c.title}</b><small>{now && c.skills.includes(now.skillId) && 'En ce moment. '}{status}</small></span>
              <span className="tint"><MiniLine {...line} /></span>
            </a>
          </li>
        )
      })}
    </ul>
  )
  const more = chapters.filter((c) => !c.main)
  return (
    <main className="page" style={theme(course)}>
      <Title>{app.followed.length > 1 ? 'Parcours' : course.title}</Title>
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
      <p className="lead">{s.rating ? `${s.title}, ${sourceOf(s.rating)}` : s.skills}</p>
      <CourseLine content={content} app={app} />
      <Legend />
      {list(chapters.filter((c) => c.main))}
      {more.length > 0 && <h2>Pour aller plus loin</h2>}
      {more.length > 0 && list(more)}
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
          <p className="muted">Arrêter un cours ne supprime rien.</p>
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
      <h2>Ma progression</h2>
      <a className="link" href="#backup">Sauvegarder ou reprendre une copie</a>
    </main>
  )
}
