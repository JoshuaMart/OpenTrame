import { canAssess, courseProgress, dayOf, dueReviews, estimateLevel, lastTest, stagesOf, type CourseContent } from '@opentrame/progress'
import { Icon, MiniLine, STATE_NAMES, StateMark } from '@opentrame/ui'
import type { AppState } from './app.ts'
import { Welcome } from './onboarding.tsx'
import { CourseHeader, CourseLine, exercisesIn, stageName, summary, Title } from './screens.tsx'
import { episodeOf } from './staging.ts'
import { plural, shortDate, sourceOf, whenIs } from './words.ts'

const MEANING = {
  mastered: 'Réussi plusieurs fois, sur des jours différents',
  fragile: 'Déjà vu, mais pas encore sûr',
  unseen: 'Pas encore commencé',
} as const
const COUNTED = { mastered: ['acquise', 'acquises'], fragile: ['fragile', 'fragiles'], unseen: ['à voir', 'à voir'] } as const

/** The first ones, then how many are left. */
const listed = (titles: string[]) => (titles.length > 5 ? `${titles.slice(0, 4).join(', ')} et ${titles.length - 4} autres` : titles.join(', '))

/** What is known, what comes back and when. What to do next is on the other screen. */
export function Progress({ app }: { app: AppState }) {
  const content = app.active
  if (!content) return <Welcome app={app} />
  const { course } = content
  const progress = courseProgress(content, app.attempts)
  const s = summary(content, app)
  const count = (state: keyof typeof MEANING) => [...progress.values()].filter((p) => p.state === state).length
  const reviews = dueReviews(content, app.attempts, app.day)

  /* A skill failed at the quick test and never taught gets a lesson, not a review. */
  const met = new Set(app.attempts.filter((a) => a.courseId === course.id && a.source !== 'problem' && (a.source !== 'placement' || a.correct)).map((a) => a.skillId))
  const days = new Map<string, string[]>()
  for (const skill of course.skills) {
    const { due } = progress.get(skill.id)!
    if (!due || !met.has(skill.id)) continue
    const day = due < app.day ? app.day : due
    days.set(day, [...(days.get(day) ?? []), skill.title])
  }
  const coming = [...days].toSorted(([a], [b]) => (a < b ? -1 : 1)).slice(0, 3)

  return (
    <main className="page">
      <CourseHeader content={content} />
      <Title>Ce que vous savez</Title>
      <p className="muted">{plural(progress.size, 'notion')} dans ce cours. Chacune se travaille en leçon, puis en révision.</p>
      <ul className="counts">
        {(['mastered', 'fragile', 'unseen'] as const).map((state) => (
          <li key={state}>
            <b>{count(state)}</b>
            <span className="tint"><StateMark state={state} /></span>
            <p><strong>{COUNTED[state][count(state) > 1 ? 1 : 0]}</strong><small>{MEANING[state]}</small></p>
          </li>
        ))}
      </ul>

      <h2>Vos révisions</h2>
      {coming.length ? (
        <ul className="rows">
          {coming.map(([day, titles]) => {
            const when = whenIs(day, app.day)
            return <li key={day}><span><b>{when[0]!.toUpperCase() + when.slice(1)}</b><small>{listed(titles)}</small></span></li>
          })}
        </ul>
      ) : (
        <p>Rien à revoir pour l’instant. Ce que vous apprenez reviendra ici, avec sa date.</p>
      )}
      {reviews.length > 0 && (
        <button type="button" className="primary" onClick={() => app.begin(content, reviews)}>
          <span>Réviser</span>
          <small>{plural(exercisesIn(content, reviews), 'question')}</small>
          <Icon name="go" />
        </button>
      )}

      <h2>Votre niveau</h2>
      <ul className="rows">
        <LevelRow content={content} app={app} />
        {course.metric === 'rating' && (
          <li>
            <a href={`#rating/${course.id}`}>
              <span>
                <b>{s.rating ? s.title : 'Mon Elo'}</b>
                <small>{s.rating ? `${s.reached ? 'Objectif atteint' : `Objectif : ${course.goal}`}. ${sourceOf(s.rating)}, ${shortDate(dayOf(s.rating.at))}` : `Objectif du cours : ${course.goal}`}</small>
              </span>
              <Icon name={s.rating ? 'next' : 'edit'} />
            </a>
          </li>
        )}
      </ul>

      {(s.started || s.rating) && (
        <>
          <h2>Depuis le début</h2>
          <CourseLine content={content} app={app} />
        </>
      )}

      <h2>Notion par notion</h2>
      <div className="by-episode">
        {stagesOf(content).flatMap(({ level, chapters }) => [
          level && <h3 key={level}>{stageName(content, level)}</h3>,
          ...chapters.map((chapter) => {
          const skills = chapter.skills.map((id) => ({ title: course.skills.find((k) => k.id === id)!.title, ...progress.get(id)! }))
          const n = (state: string) => skills.filter((k) => k.state === state).length
          const episode = episodeOf(content, chapter)
          return (
            <details key={chapter.id}>
              <summary>
                <span><b>{episode.number}. {episode.title}</b><small>{plural(n('mastered'), 'acquise')} sur {skills.length}{n('fragile') > 0 && `, ${plural(n('fragile'), 'fragile')}`}</small></span>
                <span className="tint"><MiniLine mastered={n('mastered')} fragile={n('fragile')} total={skills.length} /></span>
              </summary>
              <ul className="states">
                {skills.map((k) => (
                  <li key={k.title}>
                    <span className="tint"><StateMark state={k.state} /></span>
                    <p><b>{k.title}</b> {STATE_NAMES[k.state]}</p>
                  </li>
                ))}
              </ul>
            </details>
          )
          }),
        ])}
      </div>
    </main>
  )
}

/** The level found by the last quick test, with a way back to its answers. */
function LevelRow({ content, app }: { content: CourseContent; app: AppState }) {
  const { course } = content
  const test = lastTest(app.attempts, course.id)
  const { estimate } = estimateLevel(content, test)
  const possible = course.skills.some((k) => canAssess(content, k.id))
  return (
    <>
      {test.length > 0 && (
        <li>
          <a href={`#result/${course.id}`}>
            <span>
              <b>{estimate ? `Niveau estimé\u00a0: ${estimate}` : 'Mon dernier test'}</b>
              <small>{plural(test.filter((a) => a.correct).length, 'réponse juste', 'réponses justes')} sur {test.length}, {shortDate(dayOf(test[0]!.at))}</small>
            </span>
            <Icon name="next" />
          </a>
        </li>
      )}
      {possible && (
        <li>
          <a href={`#test/${course.id}`}>
            <span><b>{test.length ? 'Refaire le test rapide' : 'Test rapide'}</b><small>Dix questions au plus pour vous situer</small></span>
            <Icon name="next" />
          </a>
        </li>
      )}
    </>
  )
}
