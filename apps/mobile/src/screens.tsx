import {
  assessmentDue, assessmentRuns, canAssess, chapterOf, chaptersOf, chapterSteps, checkpointOf, checkpointSession, courseProgress, dayNumber, dayOf, finishedRun, openRun, stageAfter, masteredHistory, ratingHistory, ratingOnLine, stagesOf,
  type Activity, type Chapter, type ChapterStep, type CourseContent,
} from '@opentrame/progress'
import { isExercise, type Level } from '@opentrame/schema'
import { Icon, Portrait, ProgressLine, Stage, tintOf, type IconName, type Place } from '@opentrame/ui'
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { contentOf, courses, go, type AppState } from './app.ts'
import { Welcome } from './onboarding.tsx'
import { episodeOf, introOf, nextOf, pitchOf, sceneIn } from './staging.ts'
import { explain, LEVEL_NAMES, plural, shortDate } from './words.ts'

export function Title({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    scrollTo(0, 0)
    ref.current?.focus({ preventScroll: true })
  }, [])
  return <h1 ref={ref} tabIndex={-1}>{children}</h1>
}

/** The place of the scene colours the whole app, until another scene is shown. Null: back to the night blue. */
export function usePlace(place: Place | null) {
  useLayoutEffect(() => {
    if (place) document.documentElement.style.setProperty('--place', tintOf(place))
    else document.documentElement.style.removeProperty('--place')
  }, [place])
}

/** One role per tab: what comes next, what one wants to work on, what is known, how the app behaves. */
const TABS: readonly [string, string, IconName][] = [
  ['', 'Apprendre', 'learn'],
  ['practice', 'S’entraîner', 'focus'],
  ['progress', 'Progression', 'progress'],
  ['settings', 'Réglages', 'settings'],
]
/** Back to a known place, always at the same spot. */
export const Back = ({ to, children = 'Retour' }: { to: string; children?: ReactNode }) => (
  <a className="back" href={`#${to}`}><Icon name="back" />{children}</a>
)
/** Is there a new version? A dot on « Réglages » says so: nothing moves on the other screens. */
export const UpdateContext = createContext(false)

export const Tabs = ({ route }: { route: string }) => {
  const update = useContext(UpdateContext)
  return (
    <nav className="tabs" aria-label="Navigation">
      {TABS.map(([to, name, icon]) => {
        const news = update && to === 'settings'
        return (
          <a key={to} href={`#${to}`} aria-current={route === to ? 'page' : undefined}>
            <span className={news ? 'spot new' : 'spot'}><Icon name={icon} /></span>
            {name}{news && <span className="hidden">, mise à jour disponible</span>}
          </a>
        )
      })}
    </nav>
  )
}

/** Which course is shown, and the only way to change it. */
export const CourseHeader = ({ content }: { content: CourseContent }) => (
  <p className="course">
    <Portrait look={introOf(content).look} />
    <b>{content.course.title}</b>
    <a className="chip" href="#courses">Changer<span className="hidden"> de cours</span><Icon name="swap" /></a>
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

/** « Niveau A1 », or what the course aims at when it has no levels. */
export const stageName = ({ course }: CourseContent, level: Chapter['level']) =>
  course.stages ? course.stages.find((s) => s.id === level)?.title ?? null : level ? `Niveau ${level}` : course.metric === 'rating' ? `De ${course.rating.start} à ${course.rating.target} Elo` : null
export const stageReview = ({ course }: CourseContent, level: Chapter['level']) => (course.stages ? 'Révision de l’étape' : level ? `Révision du niveau ${level}` : 'Révision du cours')
export const assessmentName = ({ course }: CourseContent, level: string) => (course.stages ? 'Évaluation de l’étape' : `Évaluation du niveau ${level}`)
/** What the assessment of a level tells. Nothing may follow it yet. */
export const assessmentAim = (content: CourseContent, level: string) =>
  stageAfter(content, level) ? 'si vous pouvez passer à la suite' : `si vous avez retenu l’essentiel de ${content.course.stages ? 'cette étape' : 'ce niveau'}`
/** « le niveau A2 », in a sentence. */
export const stageIn = ({ course }: CourseContent, level: string) => (course.stages ? `l’étape «\u00a0${course.stages.find((s) => s.id === level)?.title}\u00a0»` : `le niveau ${level}`)
export const LevelMark = ({ content, skillId }: { content: CourseContent; skillId: string }) => {
  const level = content.course.skills.find((s) => s.id === skillId)?.level
  return level ? <span className="level"><span className="hidden">Niveau </span>{level}</span> : null
}

/** The chapter an activity belongs to. A review of a whole stage belongs to its last chapter. */
export const chapterFor = (content: CourseContent, { reason, skillId }: Activity) =>
  (reason.kind === 'checkpoint' ? chaptersOf(content).find((c) => c.id === reason.chapter) : chapterOf(content, skillId))!

/** What the activity is called everywhere: in the path, during it, and after it. */
export function nameOf(content: CourseContent, part: Activity): string {
  const { reason } = part
  const chapter = chapterFor(content, part)
  if (reason.kind === 'training') return 'Entraînement'
  if (reason.kind === 'checkpoint') return reason.stage ? stageReview(content, chapter.level) : `Révision de l’épisode ${episodeOf(content, chapter).number}`
  if (part.type === 'lesson') return lessonTitle(content, part.steps[0]!.lessonId)
  return reason.kind === 'due' ? 'Révision du jour' : 'Un peu d’entraînement'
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
    {steps.map((s) => <i key={s.lessonId} className={s.lessonId === now ? 'current' : s.state !== 'unseen' ? 'done' : undefined} />)}
  </span>
)

/** Where one is in what is being done: a part for each thing to answer, and the one being answered. */
export const Track = ({ at, total }: { at: number; total: number }) =>
  total > 16 ? (
    <progress className="session" max={total} value={at} aria-hidden="true" />
  ) : (
    <span className="track" aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} className={i < at ? 'done' : i === at ? 'current' : undefined} />)}</span>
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

/** Below this share of its skills with a lesson, a level is barely started. */
const DRAFT = 0.25

/** What a level still misses. The end of its lessons is not the end of the level. */
function missing({ course, planned }: CourseContent, level: Chapter['level']) {
  const ready = course.skills.filter((s) => s.level === level).length
  const total = ready + ((level && planned?.[level as Level]) || 0)
  return { ready, total, draft: ready / total < DRAFT }
}

/** Where the learner is in the level, what to do now, then the whole path. */
export function Home({ app }: { app: AppState }) {
  const content = app.active
  if (!content) return <Welcome app={app} />
  return <Path content={content} app={app} />
}

function Path({ content, app }: { content: CourseContent; app: AppState }) {
  const { course } = content
  const parts = app.next(content)
  const main = parts.at(-1)
  const stages = stagesOf(content).map((stage) => {
    const chapters = stage.chapters.map((c) => ({ chapter: c, episode: episodeOf(content, c), review: checkpointOf(content, app.attempts, c.id), ...chapterSummary(content, app, c) }))
    return { ...stage, chapters, done: chapters.reduce((n, c) => n + c.done, 0), total: chapters.reduce((n, c) => n + c.line.total, 0) }
  })
  const all = stages.flatMap((s) => s.chapters)
  const done = stages.reduce((n, s) => n + s.done, 0)
  const total = stages.reduce((n, s) => n + s.total, 0)
  const check = assessmentDue(content, app.attempts, app.profile.chapter[course.id])
  const chapter = check ? stages.find((s) => s.level === check.level)!.chapters.at(-1)!.chapter : main ? chapterFor(content, main) : all[0]!.chapter
  const stage = stages.find((s) => s.chapters.some((c) => c.chapter.id === chapter.id))!
  const { episode, scene, text } = waiting(content, app, chapter)
  usePlace(scene.place)
  const { steps } = chapterSummary(content, app, chapter)
  const lessonId = main?.type === 'lesson' ? main.steps[0]!.lessonId : undefined
  const mixed = main?.reason.kind === 'checkpoint'
  const details = main ? programme(content, app, parts) : ''
  /* A review is never an obstacle: the next lessons can come first, and it stays in the path. */
  const at = all.findIndex((c) => c.chapter.id === chapter.id)
  const after = mixed ? [...all.slice(at + 1), ...all.slice(0, at)].find((c) => c.next) : undefined
  const about = (level: Chapter['level']) => course.stages?.find((s) => s.id === level)?.text ?? (level && LEVEL_NAMES[level as Level])
  const going = check && openRun(check, assessmentRuns(app.attempts, course.id, check.level), app.day)
  const later = check && stageAfter(content, check.level)
  const beyond = course.stages?.filter((s) => s.beyond) ?? []
  const levels = stages.flatMap((s) => (s.level && !course.stages ? [{ level: s.level, ...missing(content, s.level) }] : []))
  return (
    <main className="page home" key={course.id}>
      <div className="top">
        <CourseHeader content={content} />
        <div className="overall">
          <p><b>{stageName(content, stage.level) ?? 'Tout le cours'}</b><span>{plural(stage.done, 'leçon faite', 'leçons faites')} sur {stage.total}</span></p>
          <progress max={stage.total} value={stage.done} aria-label="Leçons faites" />
        </div>
      </div>
      {check && (
        <section className="now">
          <Stage small {...scene} />
          <div>
            <Title key={check.level}>{assessmentName(content, check.level)}</Title>
            <p>Toutes les leçons sont faites. {check.parts.reduce((n, p) => n + p.ask, 0)} nouvelles questions vous disent {assessmentAim(content, check.level)}.</p>
            <a className="primary" href={`#level/${course.id}/${check.level}`}><span>{going ? 'Reprendre' : 'Commencer'}</span><Icon name="go" /></a>
            {later && <button type="button" className="link" onClick={() => app.follow(course.id, { chapter: later.chapters[0]!.id })}>Plus tard, commencer {stageIn(content, later.level!)}</button>}
            {!later && main && <button type="button" className="link" onClick={() => app.begin(content, parts)}>Plus tard, {main.reason.kind === 'due' ? 'réviser' : 's’entraîner'}</button>}
          </div>
        </section>
      )}
      {main && !check && (
        <section className="now">
          <Stage small {...scene} />
          <div>
            <p className="ep">Épisode {episode.number} sur {all.length} · {episode.title}</p>
            <Title key={main.steps[0]!.lessonId}>{nameOf(content, main)}</Title>
            {lessonId && (
              <p className="place"><Steps steps={steps} now={lessonId} /><span>Leçon {steps.findIndex((s) => s.lessonId === lessonId) + 1} sur {steps.length}</span></p>
            )}
            {lessonId && text && <p>{text}</p>}
            {details && <p className="muted">{details}</p>}
            <button type="button" className="primary" onClick={() => app.begin(content, parts)}>
              <span>{lessonId ? (done || main.reason.kind === 'unfinished' ? 'Continuer' : 'Commencer') : mixed || main.reason.kind === 'due' ? 'Réviser' : 'S’entraîner'}</span>
              <small>{plural(exercisesIn(content, parts), 'exercice')}</small>
              <Icon name="go" />
            </button>
            {after && <button type="button" className="link" onClick={() => app.follow(course.id, { chapter: after.chapter.id })}>Plus tard, passer à l’épisode {after.episode.number}</button>}
          </div>
        </section>
      )}
      <h2>Votre parcours</h2>
      <p>{plural(done, 'leçon faite', 'leçons faites')} sur {total}.{levels.length > 0 && ' Les niveaux sont une estimation.'}</p>
      {stages.map((s) => (
        <section key={s.level ?? ''} className="stage-path">
          {stageName(content, s.level) && (
            <h3>
              {stageName(content, s.level)}
              <small>
                {about(s.level) && `${about(s.level)}${course.stages ? '. ' : ', '}`}{s.done === s.total ? 'toutes les leçons sont faites' : s.done ? `${s.done} sur ${plural(s.total, 'leçon')}` : plural(s.total, 'leçon')}
                {s.level && !course.stages && missing(content, s.level).draft && '. En construction'}
              </small>
            </h3>
          )}
          <ol className="trail">
            {s.chapters.flatMap((c) => {
              const here = c.chapter.id === chapter.id && done < total && !mixed && !check
              const finished = c.done === c.line.total
              const { review } = c
              const hereToo = mixed && !check && c.chapter.id === chapter.id
              const row = (
                <li key={c.chapter.id} className={here ? 'here' : finished ? 'finished' : undefined}>
                  <a href={`#chapter/${course.id}/${c.chapter.id}`} aria-current={here ? 'step' : undefined}>
                    <span className="face"><Portrait look={c.episode.look} />{finished && <i><Icon name="check" /></i>}</span>
                    <span>
                      {here && <em>Vous êtes ici</em>}
                      <b>{c.episode.number}. {c.episode.title}</b>
                      {c.episode.title !== c.chapter.title && <span>{c.chapter.title}</span>}
                      <small>{finished ? 'Terminé' : c.done ? `${c.done} sur ${plural(c.line.total, 'leçon')}` : plural(c.line.total, 'leçon')}</small>
                    </span>
                    <Icon name="next" />
                  </a>
                </li>
              )
              if (!review) return [row]
              const label = (
                <>
                  <span className="face"><Icon name={review.state === 'done' ? 'check' : 'review'} /></span>
                  <span>
                    {hereToo && <em>Vous êtes ici</em>}
                    <b>{review.stage ? stageReview(content, s.level) : 'Révision'}</b>
                    {review.state !== 'later' && <small>{review.state === 'done' ? 'Faite' : 'À faire'}</small>}
                  </span>
                </>
              )
              return [
                row,
                <li key={`${c.chapter.id}/review`} className={`review ${hereToo ? 'here' : review.state === 'done' ? 'finished' : ''}`}>
                  {review.state === 'ready' ? (
                    <button type="button" aria-current={hereToo ? 'step' : undefined} onClick={() => app.begin(content, checkpointSession(content, app.attempts, c.chapter.id))}>{label}</button>
                  ) : (
                    <p>{label}</p>
                  )}
                </li>,
              ]
            })}
            {content.assessments?.filter((a) => a.level === s.level).map((a) => {
              const passed = finishedRun(a, assessmentRuns(app.attempts, course.id, a.level))
              return (
                <li key={a.level} className={`review ${check === a ? 'here' : passed ? 'finished' : ''}`}>
                  <a href={`#level/${course.id}/${a.level}`} aria-current={check === a ? 'step' : undefined}>
                    <span className="face"><Icon name={passed ? 'check' : 'focus'} /></span>
                    <span>
                      {check === a && <em>Vous êtes ici</em>}
                      <b>{assessmentName(content, a.level)}</b>
                      {passed && <small>Faite</small>}
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
      {(levels.length > 0 || course.metric === 'rating') && (
        <details className="pause">
          <summary><Icon name="info" />{course.stages ? 'Que veut dire cet objectif ?' : 'Que veut dire ce niveau ?'}<Icon name="down" /></summary>
          {levels.length > 0 ? (
            <>
              <p>L’auteur du cours a choisi le niveau de chaque leçon. Aucun professeur n’a encore vérifié ces choix.</p>
              <p>Un épisode peut contenir des leçons plus faciles que son niveau, parce que la suite en a besoin.</p>
              <p>Finir les leçons {levels[0]!.level} ne veut pas dire que vous avez le niveau {levels[0]!.level}. Il manque encore des leçons :</p>
              <ul>{levels.map((l) => <li key={l.level}>{l.level} : {plural(l.ready, 'notion prête', 'notions prêtes')} sur {l.total}</li>)}</ul>
            </>
          ) : (
            <>
              <p>Les étapes suivent l’ordre du cours. L’objectif de {course.goal} est un repère : finir le cours ne garantit pas de l’atteindre. Il faut aussi jouer de vraies parties.</p>
              {beyond.length > 0 && <p>{beyond.length > 1 ? 'Ces étapes viennent après l’objectif' : 'Cette étape vient après l’objectif'}{'\u00a0'}: {beyond.map((s) => `«\u00a0${s.title}\u00a0»`).join(', ')}. Vous pouvez les commencer quand vous voulez, si vous savez déjà jouer.</p>}
            </>
          )}
        </details>
      )}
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
              <span className="go">Choisir<Icon name="go" /></span>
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
  usePlace(content ? introOf(content).place : null)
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
        <Back to={app.followed.length ? 'courses' : 'welcome'} />
        <Title>{course.title}</Title>
        {gain && <p>Vous allez apprendre à {gain}.</p>}
        <p>{text}</p>
        <p className="muted">
          {plural(others.length + 1, 'épisode')} et {plural(course.skills.flatMap((s) => s.lessons).length, 'leçon')}. Ce que vous avez appris revient les jours suivants, jusqu’à ce que ce soit acquis.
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
        <h2>Ou choisissez un épisode</h2>
        <ul className="rows">
          {others.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => start(c)}>
                <Portrait look={episodeOf(content, c).look} />
                <span><b>{c.title}</b><small>{c.level && `${stageName(content, c.level)}, `}{plural(chapterSteps(content, [], c).length, 'leçon')}</small></span>
                <Icon name="next" />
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
            <span className="hidden">{word(c)}</span><Icon name="next" />
          </button>
        </li>
      ))}
    </ul>
  )
  return (
    <main className="page">
      <Back to="" />
      <Title>Changer de cours</Title>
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
          <summary><Icon name="pause" />Mettre un cours en pause<Icon name="down" /></summary>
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
