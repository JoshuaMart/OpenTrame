import {
  assessmentDue, assessmentRuns, chapterOf, chaptersOf, chapterSteps, checkpointOf, checkpointSession, finishedRun, openRun, stageAfter, stagesOf,
  type Activity, type Chapter, type ChapterStep, type CourseContent,
} from '@libreanglais/progress'
import { isExercise } from '@libreanglais/schema'
import { Icon, Portrait, Stage, tintOf, type IconName, type Place } from '@libreanglais/ui'
import { createContext, useContext, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { type AppState } from './app.ts'
import { StartPoint } from './onboarding.tsx'
import { episodeOf, nextOf, sceneIn } from './staging.ts'
import { explain, LEVEL_NAMES, plural } from './words.ts'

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

/** « Niveau A1 », or nothing in a course without levels. */
export const stageName = (level: Chapter['level']) => (level ? `Niveau ${level}` : null)
export const stageReview = (level: Chapter['level']) => (level ? `Révision du niveau ${level}` : 'Révision du cours')
export const assessmentName = (level: string) => `Évaluation du niveau ${level}`
/** What the assessment of a level tells. Nothing may follow it yet. */
export const assessmentAim = (content: CourseContent, level: string) =>
  stageAfter(content, level) ? 'si vous pouvez passer à la suite' : 'si vous avez retenu l’essentiel de ce niveau'
/** « le niveau A2 », in a sentence. */
export const stageIn = (level: string) => `le niveau ${level}`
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
  if (reason.kind === 'checkpoint') return reason.stage ? stageReview(chapter.level) : `Révision de l’épisode ${episodeOf(content, chapter).number}`
  if (part.type === 'lesson') return lessonTitle(content, part.steps[0]!.lessonId)
  return reason.kind === 'due' ? 'Révision du jour' : 'Un peu d’entraînement'
}

const lessonTitle = ({ lessons }: CourseContent, id: string) => lessons.find((l) => l.id === id)!.title

export function chapterSummary(content: CourseContent, app: AppState, chapter: Chapter) {
  const steps = chapterSteps(content, app.attempts, chapter)
  const n = (state: string) => steps.filter((s) => s.state === state).length
  const line = { mastered: n('mastered'), fragile: n('fragile'), unseen: n('unseen'), total: steps.length }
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
  const total = ready + ((level && planned?.[level]) || 0)
  return { ready, total, draft: ready / total < DRAFT }
}

/** Where the learner is in the level, what to do now, then the whole path. */
export function Home({ app }: { app: AppState }) {
  const content = app.active
  if (!content) return <StartPoint app={app} />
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
  const going = check && openRun(check, assessmentRuns(app.attempts, course.id, check.level), app.day)
  const later = check && stageAfter(content, check.level)
  const levels = stages.flatMap((s) => (s.level ? [{ level: s.level, ...missing(content, s.level) }] : []))
  return (
    <main className="page home" key={course.id}>
      <div className="top">
        <div className="overall">
          <p><b>{stageName(stage.level) ?? 'Tout le cours'}</b><span>{plural(stage.done, 'leçon faite', 'leçons faites')} sur {stage.total}</span></p>
          <progress max={stage.total} value={stage.done} aria-label="Leçons faites" />
        </div>
      </div>
      {check && (
        <section className="now">
          <Stage small {...scene} />
          <div>
            <Title key={check.level}>{assessmentName(check.level)}</Title>
            <p>Toutes les leçons sont faites. {check.parts.reduce((n, p) => n + p.ask, 0)} nouvelles questions vous disent {assessmentAim(content, check.level)}.</p>
            <a className="primary" href={`#level/${course.id}/${check.level}`}><span>{going ? 'Reprendre' : 'Commencer'}</span><Icon name="go" /></a>
            {later && <button type="button" className="link" onClick={() => app.follow(course.id, { chapter: later.chapters[0]!.id })}>Plus tard, commencer {stageIn(later.level!)}</button>}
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
          {stageName(s.level) && (
            <h3>
              {stageName(s.level)}
              <small>
                {s.level && `${LEVEL_NAMES[s.level]}, `}{s.done === s.total ? 'toutes les leçons sont faites' : s.done ? `${s.done} sur ${plural(s.total, 'leçon')}` : plural(s.total, 'leçon')}
                {s.level && missing(content, s.level).draft && '. En construction'}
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
                    <b>{review.stage ? stageReview(s.level) : 'Révision'}</b>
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
                      <b>{assessmentName(a.level)}</b>
                      {passed && <small>Faite</small>}
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
      {levels.length > 0 && (
        <details className="pause">
          <summary><Icon name="info" />Que veut dire ce niveau ?<Icon name="down" /></summary>
          <p>L’auteur du cours a choisi le niveau de chaque leçon. Aucun professeur n’a encore vérifié ces choix.</p>
          <p>Un épisode peut contenir des leçons plus faciles que son niveau, parce que la suite en a besoin.</p>
          <p>Finir les leçons {levels[0]!.level} ne veut pas dire que vous avez le niveau {levels[0]!.level}. Il manque encore des leçons :</p>
          <ul>{levels.map((l) => <li key={l.level}>{l.level} : {plural(l.ready, 'notion prête', 'notions prêtes')} sur {l.total}</li>)}</ul>
        </details>
      )}
    </main>
  )
}
