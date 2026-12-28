import { chaptersOf, courseProgress, dueReviews, lessonsOf, activityFor, finishedDialogues, trainable, trainingByType, trainingSession, type Activity, type CourseContent } from '@opentrame/progress'
import type { Step } from '@opentrame/schema'
import { Icon, type IconName } from '@opentrame/ui'
import { Fragment } from 'react'
import { contentOf, go, type AppState } from './app.ts'
import { CONVERSATIONS } from './conversations.ts'
import { Welcome } from './onboarding.tsx'
import { problemsOpen, ProblemsRow } from './problems.tsx'
import { Back, CourseHeader, exercisesIn, Home, LevelMark, Title } from './screens.tsx'
import { HELD, heldOf, plural } from './words.ts'

/** Types worth training alone. The rest comes back mixed, by subject. */
const KINDS: readonly { type: Step['type']; name: string; icon: IconName; size: number; count: (n: number) => string }[] = [
  { type: 'speaking', name: 'Parler', icon: 'mic', size: 5, count: (n) => `${plural(n, 'phrase')} à dire à voix haute` },
  { type: 'listening', name: 'Écouter', icon: 'listen', size: 5, count: (n) => `${plural(n, 'phrase')} à comprendre` },
  { type: 'sounds', name: 'Les sons', icon: 'listen', size: 5, count: (n) => `${plural(n, 'son')} à reconnaître` },
  { type: 'reading', name: 'Lire', icon: 'learn', size: 2, count: (n) => `${plural(n, 'texte')} à relire` },
]

const capital = (text: string) => text[0]!.toUpperCase() + text.slice(1)

const Choice = ({ icon, title, about, onClick }: { icon: IconName; title: string; about: string; onClick: () => void }) => (
  <li>
    <button type="button" onClick={onClick}>
      <span className="tile"><Icon name={icon} /></span>
      <span><b>{title}</b><small>{about}</small></span>
      <Icon name="next" />
    </button>
  </li>
)

/** What the learner wants to work on, apart from the path: what comes back today, a type of exercise, or a subject. */
export function Training({ app }: { app: AppState }) {
  const content = app.active
  if (!content) return <Welcome app={app} />
  const { course, lessons } = content
  const met = new Set(trainable(content, app.attempts))
  const progress = courseProgress(content, app.attempts)
  const due = dueReviews(content, app.attempts, app.day)
  const mix = trainingSession(content, app.attempts, [...met])
  const kinds = KINDS.map((k) => ({ ...k, parts: trainingByType(content, app.attempts, k.type, k.size), exists: lessons.some((l) => l.steps.some((s) => s.type === k.type)) }))
  const groups = (course.groups ?? []).map((g) => {
    const themes = course.themes.filter((t) => t.group === g.id)
    return { ...g, themes, parts: trainingSession(content, app.attempts, course.skills.filter((s) => themes.some((t) => t.id === s.theme)).map((s) => s.id)) }
  })
  const scenes = finishedDialogues(content, app.attempts).length
  const closed = [...groups.filter((g) => !g.parts.length).map((g) => g.title), ...(!scenes && lessons.some((l) => l.steps.some((s) => s.type === 'dialogue')) ? ['Conversation'] : []), ...kinds.filter((k) => k.exists && !k.parts.length).map((k) => k.name)]
  const problems = problemsOpen(content, app)
  const start = (parts: Activity[]) => app.begin(content, parts)
  const main = due.length ? due : mix
  return (
    <main className="page">
      <CourseHeader content={content} />
      <Title>S’entraîner</Title>
      {main.length > 0 ? (
        <section className="standing">
          <h2>{due.length ? 'À revoir aujourd’hui' : 'Un peu de tout'}</h2>
          <p>{due.length ? `${[...new Set(due.map((p) => course.skills.find((s) => s.id === p.skillId)!.title))].join(', ')}.` : 'Des questions sur ce que vous avez déjà appris, en commençant par ce qui est le moins sûr.'}</p>
          <button type="button" className="primary" onClick={() => start(main)}>
            <span>{due.length ? 'Réviser' : 'S’entraîner'}</span>
            <small>{plural(exercisesIn(content, main), 'exercice')}</small>
            <Icon name="go" />
          </button>
        </section>
      ) : (
        <>
          <p>Après votre première leçon, vous pourrez revoir ici ce que vous avez appris. Vous pouvez aussi choisir un sujet.</p>
          <a className="primary" href="#">Aller à la leçon<Icon name="go" /></a>
        </>
      )}

      {(problems || scenes > 0 || groups.some((g) => g.parts.length) || kinds.some((k) => k.parts.length) || (due.length > 0 && mix.length > 0)) && (
        <>
          <h2>Par exercice</h2>
          <ul className="rows">
            {problems && <ProblemsRow content={content} app={app} />}
            {groups.map((g) => g.parts.length > 0 && <Choice key={g.id} icon="edit" title={g.title} about={`${plural(exercisesIn(content, g.parts), 'exercice')} sur ce que vous avez déjà vu`} onClick={() => start(g.parts)} />)}
            {scenes > 0 && <Choice icon="talk" title="Conversation" about={`${plural(scenes, 'scène')} à rejouer${CONVERSATIONS[course.id] ? ', ou une conversation libre' : ' à voix haute'}`} onClick={() => go(`scenes/${course.id}`)} />}
            {kinds.map((k) => k.parts.length > 0 && <Choice key={k.type} icon={k.icon} title={k.name} about={capital(k.count(k.parts.length))} onClick={() => start(k.parts)} />)}
            {due.length > 0 && mix.length > 0 && <Choice icon="review" title="Un peu de tout" about={`${plural(exercisesIn(content, mix), 'exercice')} sur ce que vous avez appris`} onClick={() => start(mix)} />}
          </ul>
        </>
      )}
      {met.size > 0 && closed.length > 0 && <p className="muted">{closed.map((name) => `«\u00a0${name}\u00a0»`).join(', ').replace(/, ([^,]*)$/, ' et $1')} : après votre première leçon de ce type.</p>}

      <h2>Par sujet</h2>
      <Themes content={content} progress={progress} met={met} list={course.themes.filter((t) => !t.group)} />
      {groups.map((g) => (
        <Fragment key={g.id}>
          <h3>{g.title}</h3>
          <Themes content={content} progress={progress} met={met} list={g.themes} />
        </Fragment>
      ))}
    </main>
  )
}

function Themes({ content: { course }, progress, met, list }: { content: CourseContent; progress: ReturnType<typeof courseProgress>; met: ReadonlySet<string>; list: CourseContent['course']['themes'] }) {
  return (
    <ul className="rows">
      {list.map((t) => {
        const skills = course.skills.filter((s) => s.theme === t.id)
        const seen = skills.filter((s) => met.has(s.id))
        const again = seen.filter((s) => heldOf(progress.get(s.id)!) === 'again').length
        return (
          <li key={t.id}>
            <a href={`#theme/${course.id}/${t.id}`}>
              <span>
                <b>{t.title}</b>
                <small>{seen.length ? `${plural(seen.length, 'notion vue', 'notions vues')} sur ${skills.length}${again ? `, ${again} à retravailler` : ''}` : `${plural(skills.length, 'notion')} à découvrir`}</small>
              </span>
              <Icon name="next" />
            </a>
          </li>
        )
      })}
    </ul>
  )
}

/** Address: `theme/<course>/<theme>`. One subject: train what was met, or take a lesson ahead of the path. */
export function Theme({ route, app }: { route: string; app: AppState }) {
  const [courseId = '', themeId = ''] = route.split('/')
  const content = contentOf(courseId)
  const theme = content?.course.themes.find((t) => t.id === themeId)
  if (!content || !theme) return <Home app={app} />
  const progress = courseProgress(content, app.attempts)
  const met = new Set(trainable(content, app.attempts))
  /* In the order of the path: from the easiest to the hardest. */
  const rank = new Map(chaptersOf(content).flatMap((c) => c.skills).map((id, i) => [id, i]))
  const skills = content.course.skills.filter((s) => s.theme === theme.id).toSorted((a, b) => rank.get(a.id)! - rank.get(b.id)!)
  const seen = skills.filter((s) => met.has(s.id))
  const parts = trainingSession(content, app.attempts, seen.map((s) => s.id))
  return (
    <main className="page">
      <Back to="practice">S’entraîner</Back>
      <Title>{theme.title}</Title>
      {parts.length > 0 ? (
        <button type="button" className="primary" onClick={() => app.begin(content, parts)}>
          <span>S’entraîner</span>
          <small>{plural(exercisesIn(content, parts), 'exercice')}</small>
          <Icon name="go" />
        </button>
      ) : (
        <p>Vous n’avez encore rien vu sur ce sujet. Choisissez une leçon, même si votre parcours n’y est pas encore.</p>
      )}
      <Skills title="Déjà vu" content={content} app={app} list={seen} about={(id) => capital(HELD[heldOf(progress.get(id)!)])} />
      <Skills title="À découvrir" content={content} app={app} list={skills.filter((s) => !met.has(s.id))} about={(id) => {
        const before = content.course.skills.find((s) => s.id === id)!.requires.find((r) => !met.has(r))
        const count = plural(lessonsOf(content, id).length, 'leçon')
        return before ? `${count}. Plus facile après « ${content.course.skills.find((s) => s.id === before)!.title} »` : count
      }} />
    </main>
  )
}

/** One touch starts: the lesson that is left, or else a training on this skill. */
function Skills({ title, content, app, list, about }: { title: string; content: CourseContent; app: AppState; list: CourseContent['course']['skills']; about: (id: string) => string }) {
  if (!list.length) return null
  return (
    <>
      <h2>{title}</h2>
      <ul className="rows">
        {list.map((s) => {
          const lesson = activityFor(content, app.attempts, s.id, { kind: 'chosen' })
          const left = lesson?.type === 'lesson'
          const parts = left ? [lesson] : trainingSession(content, app.attempts, [s.id])
          return (
            <li key={s.id}>
              <button type="button" onClick={() => app.begin(content, parts)}>
                <span><b>{s.title} <LevelMark content={content} skillId={s.id} /></b><small>{about(s.id)}{left && title === 'Déjà vu' && ', une leçon à faire'}</small></span>
                <Icon name="next" />
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}
