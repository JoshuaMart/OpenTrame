import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core'
import { attemptsOf, canAssess, courseProgress, dayNumber, dayOf, masteredHistory, ratingHistory, ratingOnLine, skillProgress, type CourseContent } from '@opentrame/progress'
import { isExercise, type Course } from '@opentrame/schema'
import { Legend, MiniLine, ProgressLine, STATE_NAMES, StateMark, StepView } from '@opentrame/ui'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { contentOf, courses, go, type AppState, type Session } from './app.ts'
import { explain, plural, shortDate, sourceOf, whenIs } from './words.ts'

const REPOSITORY = 'https://github.com/JoshuaMart/OpenTrame'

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

export const themeOf = (course: Course, skill: Course['skills'][number]) => course.themes.find((t) => t.id === skill.theme)?.title

/** With a single theme, there is nothing to choose. */
const FocusLink = ({ course, children }: { course: Course; children: ReactNode }) =>
  course.themes.length > 1 && <a className="link" href={`#focus/${course.id}`}>{children}</a>

const TABS = [['', 'Accueil'], ['path', 'Parcours'], ['catalogue', 'Catalogue']] as const
export const Tabs = ({ route }: { route: string }) => (
  <nav className="tabs" aria-label="Navigation">
    {TABS.map(([to, name]) => (
      <a key={to} href={`#${to}`} aria-current={route === to ? 'page' : undefined}>
        {name}
      </a>
    ))}
  </nav>
)

/** Everything a screen says about a course, from the answers and from the ratings typed by the learner. */
function summary(content: CourseContent, app: AppState) {
  const { course } = content
  const progress = [...courseProgress(content, app.attempts).values()]
  const n = (state: string) => progress.filter((p) => p.state === state).length
  const [mastered, fragile, unseen, total] = [n('mastered'), n('fragile'), n('unseen'), progress.length]
  const skills =
    mastered > 0
      ? `${plural(mastered, 'notion acquise', 'notions acquises')} sur ${total}`
      : fragile > 0
        ? plural(fragile, 'notion en cours', 'notions en cours')
        : 'Prêt à commencer'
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
      spoken: `${rating.value} Elo, objectif ${target}`,
      line: { mastered: ratingOnLine(rating.value, course.rating), fragile: 0, unseen: 0, total: target - start },
    }
  }
  return {
    ...base,
    rating: undefined,
    reached: false,
    title: skills,
    spoken: `${plural(mastered, 'acquise')}, ${plural(fragile, 'fragile')}, ${unseen} à voir`,
    line: { mastered, fragile, unseen, total },
  }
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
  const [first] = days
  const span = first ? dayNumber(app.day) - dayNumber(first.day) : 0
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
      remaining={[...Array<'fragile'>(line.fragile).fill('fragile'), ...Array<'unseen'>(line.unseen).fill('unseen')]}
      total={line.total}
      from={first ? shortDate(first.day) : null}
      /* A level such as an Elo is not shown at the end of a line that counts skills. */
      goal={course.metric === 'rating' && !rating ? plural(line.total, 'notion') : course.goal}
    />
  )
}

function StartButton({ content, app }: { content: CourseContent; app: AppState }) {
  const activity = app.next(content)
  if (!activity) return null
  const skill = content.course.skills.find((s) => s.id === activity.skillId)!
  const exercises = activity.steps.filter(({ lessonId, stepId }) => {
    const step = content.lessons.find((l) => l.id === lessonId)?.steps.find((s) => s.id === stepId)
    return step && isExercise(step)
  }).length
  return (
    <>
      <p className="why">
        <b>Pourquoi cet exercice ?</b> {explain(activity.reason, app.day, (id) => content.course.skills.find((s) => s.id === id)?.title ?? '')}
      </p>
      <button type="button" className="primary" onClick={() => app.begin(content, activity)}>
        <span>{skill.title}</span>
        <small>{plural(exercises, 'exercice')}</small>
      </button>
    </>
  )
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

export function Home({ app }: { app: AppState }) {
  if (!app.active) return <Welcome app={app} />
  const { course } = app.active
  const s = summary(app.active, app)
  const others = app.followed.filter((c) => c !== app.active)
  return (
    <main>
      <section className="hero" style={theme(course)} key={course.id}>
        <LightStatusBar />
        <p className="course-name">{course.title}</p>
        <Title>{s.title}</Title>
        {s.rating && <p>{sourceOf(s.rating)}, le {shortDate(dayOf(s.rating.at))}</p>}
        <p>{s.reached ? `Objectif de ${course.goal} atteint` : `Objectif\u00a0: ${course.goal}`}</p>
        <a className="graph" href="#path" aria-label={`${course.title} : ${s.spoken}. Ouvrir le parcours`}>
          <CourseLine content={app.active} app={app} />
        </a>
        {s.rating ? <p>Leçons{'\u00a0'}: {s.skills.toLowerCase()}</p> : <Legend />}
        {course.metric === 'rating' && (
          <a className="link" href={`#rating/${course.id}`}>{s.rating ? 'Mettre à jour mon Elo' : 'Saisir mon Elo'}</a>
        )}
        <StartButton content={app.active} app={app} />
      </section>
      <div className="page">
        {others.length > 0 && (
          <>
            <h2>{others.length > 1 ? 'Vos autres cours' : 'Votre autre cours'}</h2>
            <ul className="rows">
              {others.map((c) => {
                const o = summary(c, app)
                return (
                  <li key={c.course.id}>
                    <button type="button" style={theme(c.course)} onClick={() => app.show(c.course.id)}>
                      <span>
                        <b>{c.course.title}</b>
                        <small>{o.title}</small>
                      </span>
                      <span className="tint"><MiniLine {...o.line} /></span>
                      <u>Afficher</u>
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        )}
        <div className="links">
          {courses.length > app.followed.length && <a className="link" href="#catalogue">Ajouter un cours</a>}
          <a className="link" href="#backup">Sauvegarder ma progression</a>
        </div>
      </div>
    </main>
  )
}

const CourseChoice = ({ list, label }: { list: CourseContent[]; label: string }) => (
  <ul className="rows">
    {list.map(({ course }) => (
      <li key={course.id}>
        <span>
          <b>{course.title}</b>
          <small>{course.description}</small>
        </span>
        <a className="secondary small" href={`#start/${course.id}`} aria-label={`${label} : ${course.title}`}>
          {label}
        </a>
      </li>
    ))}
  </ul>
)

function Welcome({ app }: { app: AppState }) {
  return (
    <main className="page">
      <Title>Que voulez-vous apprendre ?</Title>
      <p>{app.attempts.length ? 'Votre progression est gardée. Reprenez un cours quand vous voulez.' : 'Choisissez un cours pour commencer. Vous pourrez en ajouter d’autres.'}</p>
      <CourseChoice list={courses} label="Choisir" />
      <a className="link" href="#backup">Reprendre une sauvegarde</a>
    </main>
  )
}

export function StartPoint({ id, app }: { id: string; app: AppState }) {
  const content = contentOf(id)
  const [choosing, setChoosing] = useState(false)
  if (!content) return <Home app={app} />
  const { course } = content
  const start = (skillId: string) => {
    app.follow(id, skillId)
    const activity = app.choose(content, skillId)
    if (activity) app.begin(content, activity)
    else go('')
  }
  return (
    <main className="page" style={theme(course)}>
      <a className="link" href="#">Retour</a>
      <Title>{course.title}</Title>
      {choosing ? (
        <>
          <p>Touchez la notion que vous voulez travailler en premier. Les précédentes viendront à la fin.</p>
          <div className="stack">
            {course.skills.map((s) => (
              <button type="button" className="secondary" key={s.id} onClick={() => start(s.id)}>
                <span>{s.title}</span>
                <small>{themeOf(course, s)}</small>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p>{course.description}. Par où voulez-vous commencer ?</p>
          <div className="stack">
            <button type="button" className="primary" onClick={() => start(course.skills[0]!.id)}>Je débute</button>
            {course.skills.some((s) => canAssess(content, s.id)) && (
              <button type="button" className="secondary" onClick={() => { app.follow(id); go(`test/${id}`) }}>Faire un test rapide</button>
            )}
            <button type="button" className="secondary" onClick={() => setChoosing(true)}>Choisir où commencer</button>
          </div>
          <FocusLink course={course}>Je sais déjà ce que je veux travailler</FocusLink>
        </>
      )}
    </main>
  )
}

export function Path({ app }: { app: AppState }) {
  if (!app.active) return <Welcome app={app} />
  const { course } = app.active
  const progress = courseProgress(app.active, app.attempts)
  const content = app.active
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
      <FocusLink course={course}>Choisir mes priorités</FocusLink>
      <p>Touchez une notion pour la travailler maintenant.</p>
      <ul className="rows skills">
        {course.skills.map((s) => {
          const p = progress.get(s.id)!
          const activity = app.choose(content, s.id)
          return (
            <li key={s.id}>
              <button type="button" disabled={!activity} onClick={() => activity && app.begin(content, activity)}>
                <span className="tint"><StateMark state={p.state} /></span>
                <span>
                  <b>{s.title}</b>
                  <small>
                    {themeOf(course, s)}
                    {app.profile.focus[course.id]?.includes(s.theme) && ', prioritaire'}
                    {p.due && `. À revoir ${whenIs(p.due, app.day)}`}
                  </small>
                </span>
                <span>{STATE_NAMES[p.state]}</span>
              </button>
              {p.state !== 'mastered' && p.streak < 2 && canAssess(content, s.id) && (
                <a className="link known" href={`#test/${course.id}/${s.id}`} aria-label={`Je connais déjà : ${s.title}`}>Je connais déjà</a>
              )}
            </li>
          )
        })}
      </ul>
      {course.skills.some((s) => canAssess(content, s.id)) && <a className="link" href={`#test/${course.id}`}>Refaire un test rapide</a>}
    </main>
  )
}

export function Catalogue({ app }: { app: AppState }) {
  const [message, setMessage] = useState('')
  const rest = courses.filter((c) => !app.followed.includes(c))
  const known = rest.filter((c) => summary(c, app).started)
  const fresh = rest.filter((c) => !known.includes(c))
  return (
    <main className="page">
      <Title>Catalogue</Title>
      <p>Arrêter un cours ne supprime rien : vous le retrouvez là où vous l’avez laissé.</p>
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
          <h2>{app.followed.length + known.length ? 'Autres cours' : 'Tous les cours'}</h2>
          <CourseChoice list={fresh} label="Choisir" />
        </>
      )}
    </main>
  )
}

function reportUrl(courseId: string, lessonId: string, stepId: string) {
  const place = `${courseId} / ${lessonId} / ${stepId}`
  return `${REPOSITORY}/issues/new?${new URLSearchParams({ title: `Erreur dans ${place}`, body: `Exercice : ${place}\n\nCe qui ne va pas :\n` })}`
}

export function Doing({ session, app }: { session: Session; app: AppState }) {
  const { content, activity } = session
  const { course, lessons } = content
  const [at, setAt] = useState(0)
  /** Result of the first try of each exercise. */
  const [results, setResults] = useState<Record<string, boolean>>({})
  const place = activity.steps[at]
  const lesson = lessons.find((l) => l.id === place?.lessonId)
  const step = lesson?.steps.find((s) => s.id === place?.stepId)
  if (!place || !lesson || !step) return <Finished session={session} app={app} results={Object.values(results)} />

  const last = at === activity.steps.length - 1
  return (
    <main className="page doing" style={theme(course)}>
      <div className="bar">
        <a className="link" href="#">Quitter</a>
        <span>Étape {at + 1} sur {activity.steps.length}</span>
      </div>
      <Title key={at}>{lesson.title}</Title>
      <StepView
        key={`${lesson.id}/${step.id}`}
        step={step}
        lang={course.targetLanguage}
        nextLabel={last ? 'Terminer' : 'Continuer'}
        onNext={() => setAt(at + 1)}
        onAnswer={(a) => {
          const own = results[step.id]
          if (own === undefined) setResults({ ...results, [step.id]: a.correct && !a.assisted })
          app.record({
            ...a,
            courseId: course.id,
            skillId: activity.skillId,
            lessonId: lesson.id,
            stepId: step.id,
            source: activity.type,
          })
        }}
      />
      <footer>
        {(lesson.ai || !lesson.reviewers.length) && (
          <p className="muted">{lesson.ai ? 'Leçon écrite avec l’IA' : 'Leçon'}{lesson.reviewers.length ? '.' : ', pas encore relue par une personne.'}</p>
        )}
        <a className="link" href={reportUrl(course.id, lesson.id, step.id)} target="_blank" rel="noreferrer">Signaler une erreur</a>
      </footer>
    </main>
  )
}

function Finished({ session, app, results }: { session: Session; app: AppState; results: boolean[] }) {
  const { content, activity } = session
  const { course } = content
  const skill = course.skills.find((s) => s.id === activity.skillId)!
  const p = skillProgress(attemptsOf(app.attempts, course.id).filter((a) => a.skillId === skill.id))
  const right = results.filter(Boolean).length
  const other = app.followed.find((c) => c.course.id !== course.id)
  return (
    <main className="page" style={theme(course)}>
      <Title>Séance terminée</Title>
      {results.length > 0 && <p className="lead">{right} sur {results.length} du premier coup, sans aide.</p>}
      <div className="state">
        <span className="tint"><StateMark state={p.state} /></span>
        <p>
          <b>{skill.title} : {STATE_NAMES[p.state]}</b>
          {p.state === 'fragile' && ' Il faut trois réussites de suite, sur deux jours différents, pour l’acquérir.'}
          {p.due && ` À revoir ${whenIs(p.due, app.day)}.`}
        </p>
      </div>
      <div className="stack">
        <a className="primary" href="#">Revenir à l’accueil</a>
        {other && (
          <button type="button" className="secondary" onClick={() => { app.show(other.course.id); go('') }}>
            Passer à l’autre cours : {other.course.title}
          </button>
        )}
      </div>
    </main>
  )
}
