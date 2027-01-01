import { assessmentResult, assessmentRuns, finishedRun, isTest, canAssess, courseProgress, dayOf, dueReviews, estimateLevel, hasWords, lastTest, missedWords, stagesOf, type CourseContent } from '@opentrame/progress'
import type { Step } from '@opentrame/schema'
import { Icon } from '@opentrame/ui'
import type { AppState } from './app.ts'
import { Missed } from './doing.tsx'
import { Welcome } from './onboarding.tsx'
import { assessmentAim, assessmentName, CourseHeader, CourseLine, stageName, summary, Title } from './screens.tsx'
import { HELD, heldOf, plural, shortDate, sourceOf, whenIs, type Held } from './words.ts'

/** What an exercise trains, in the words of a learner. A new type of step needs a line here to be counted. */
const KINDS: readonly { name: string; types: readonly Step['type'][] }[] = [
  { name: 'Mots', types: ['words'] },
  { name: 'Écoutes', types: ['listening'] },
  { name: 'Sons', types: ['sounds'] },
  { name: 'Lectures', types: ['reading'] },
  { name: 'À voix haute', types: ['speaking'] },
  { name: 'Conversations', types: ['dialogue'] },
  { name: 'Phrases', types: ['gap-choice'] },
  { name: 'Règles du jeu', types: ['chess-squares'] },
  { name: 'Positions', types: ['chess-line'] },
]
/** A word is one thing to know, a dialogue too. */
const sizeOf = (step: Step) => (step.type === 'words' ? step.words.length : 1)

/** The first ones, then how many are left. */
const listed = (titles: string[]) => (titles.length > 5 ? `${titles.slice(0, 4).join(', ')} et ${titles.length - 4} autres` : titles.join(', '))
const capital = (text: string) => text[0]!.toUpperCase() + text.slice(1)

/** « 2 acquises, 1 à confirmer ». Nothing for what was not seen: it is not a failure. */
function sentence(all: readonly Held[]): string {
  const n = (h: Held) => all.filter((x) => x === h).length
  return [n('mastered') && plural(n('mastered'), 'acquise'), n('confirm') && `${n('confirm')} à confirmer`, n('again') && `${n('again')} à retravailler`].filter(Boolean).join(', ')
}

/** What is known, what comes back and when. What to do next, and what was never seen, are on the other screen. */
export function Progress({ app }: { app: AppState }) {
  const content = app.active
  if (!content) return <Welcome app={app} />
  const { course, lessons } = content
  const progress = courseProgress(content, app.attempts)
  const s = summary(content, app)
  const reviews = dueReviews(content, app.attempts, app.day)
  const own = app.attempts.filter((a) => a.courseId === course.id && a.source !== 'problem')

  /* A skill failed at the quick test and never taught gets a lesson, not a review. */
  const met = new Set(own.filter((a) => !isTest(a) || a.correct).map((a) => a.skillId))
  const held = (id: string): Held => (met.has(id) ? heldOf(progress.get(id)!) : 'unseen')
  const titleOf = (id: string) => course.skills.find((k) => k.id === id)!.title

  const stages = stagesOf(content)
  const latest = own.findLast((a) => met.has(a.skillId))?.skillId
  const stage = stages.find((x) => x.chapters.some((c) => latest && c.skills.includes(latest))) ?? stages[0]!
  const inStage = stage.chapters.flatMap((c) => c.skills)
  const states = inStage.map(held)
  const share = (h: Held[]) => states.filter((x) => h.includes(x)).length

  /* A listening or a sound that was read was not heard, and a sentence that was skipped was not said. */
  const typeOf = new Map(lessons.flatMap((l) => l.steps.map((x) => [`${l.id}/${x.id}`, x.type] as const)))
  const reallyDone = (a: (typeof own)[number]) => {
    const type = typeOf.get(`${a.lessonId}/${a.stepId}`)
    return type === 'listening' || type === 'sounds' ? !a.assisted : type !== 'speaking' || a.correct
  }
  const done = new Set(own.filter((a) => !isTest(a) && reallyDone(a)).map((a) => `${a.lessonId}/${a.stepId}`))
  const steps = lessons.filter((l) => course.skills.some((k) => inStage.includes(k.id) && k.lessons.includes(l.id))).flatMap((l) => l.steps.map((step) => ({ step, seen: done.has(`${l.id}/${step.id}`) })))
  const kinds = KINDS.flatMap(({ name, types }) => {
    const mine = steps.filter((x) => types.includes(x.step.type))
    const total = mine.reduce((n, x) => n + sizeOf(x.step), 0)
    return total ? [{ name, total, seen: mine.reduce((n, x) => n + (x.seen ? sizeOf(x.step) : 0), 0) }] : []
  })

  const days = new Map<string, string[]>()
  for (const id of met) {
    const { due } = progress.get(id)!
    if (!due) continue
    const day = due < app.day ? app.day : due
    days.set(day, [...(days.get(day) ?? []), titleOf(id)])
  }
  const [soon] = [...days].toSorted(([a], [b]) => (a < b ? -1 : 1))

  const seen = stages.flatMap((x) => x.chapters).filter((c) => c.skills.some((id) => met.has(id)))
  const left = stages.flatMap((x) => x.chapters).length - seen.length

  return (
    <main className="page">
      <CourseHeader content={content} />
      <Title>Ce que vous savez</Title>

      {met.size === 0 ? (
        <>
          <p>Après votre première leçon, vous verrez ici ce que vous savez, et ce qu’il faut revoir.</p>
          <a className="primary" href="#">Aller à la leçon<Icon name="go" /></a>
        </>
      ) : (
        <section className="standing">
          <h2>{stageName(content, stage.level) ?? course.title}</h2>
          <div className="held-bar" aria-hidden="true">
            {([[['mastered'], ''], [['confirm', 'again'], 'part'], [['unseen'], 'rest']] as [Held[], string][]).map(([h, name]) => share(h) > 0 && <i key={name} className={name} style={{ flexGrow: share(h) }} />)}
          </div>
          <p>{capital(sentence(states) || 'Rien pour l’instant')}{sentence(states).includes(',') && ','} sur {plural(inStage.length, 'notion')}.</p>
          <h3>Déjà travaillé</h3>
          <dl>
            {kinds.map((k) => <div key={k.name}><dt>{k.name}</dt><dd><b>{k.seen}</b> sur {k.total}</dd></div>)}
          </dl>
        </section>
      )}

      {soon && (
        <>
          <h2>{reviews.length ? 'À revoir aujourd’hui' : 'Prochaine révision'}</h2>
          <p>{reviews.length ? listed(soon[1]) : `${capital(whenIs(soon[0], app.day))} : ${listed(soon[1])}`}.</p>
          <a className="secondary quiet" href="#practice"><Icon name="focus" />S’entraîner</a>
        </>
      )}

      {seen.length > 0 && (
        <>
          <h2>Ce que vous avez travaillé</h2>
          <div className="by-episode">
            {seen.map((chapter) => {
              const all = chapter.skills.map(held)
              const known = all.every((h) => h === 'mastered')
              const unseen = all.filter((h) => h === 'unseen').length
              return (
                <details key={chapter.id}>
                  <summary>
                    <span><b>{chapter.title}</b><small>{known ? 'Tout est acquis' : `${capital(sentence(all))}${unseen ? `, ${unseen} à découvrir` : ''}`}</small></span>
                    <Icon name={known ? 'check' : 'down'} />
                  </summary>
                  <ul className="held">
                    {chapter.skills.map((id) => <li key={id} className={held(id)}><b>{titleOf(id)}</b><span>{capital(HELD[held(id)])}</span>{held(id) !== 'unseen' && <Missed words={missedWords(content, app.attempts, id)} lang={course.targetLanguage} />}</li>)}
                  </ul>
                </details>
              )
            })}
          </div>
          <p className="muted">« Acquis », c’est trois réussites de suite, sur deux jours au moins.{[...met].some((id) => hasWords(content, id)) && ' Pour un mot, deux suffisent.'}</p>
          {left > 0 && <a className="secondary quiet" href="#"><Icon name="learn" />Encore {plural(left, 'épisode')} à découvrir</a>}
        </>
      )}

      <h2>{course.metric === 'rating' ? 'Votre Elo' : 'Votre niveau'}</h2>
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
      {/* The line has a real measure only with an Elo. */}
      {s.rating && <CourseLine content={content} app={app} />}
    </main>
  )
}

const VERDICTS = { ready: 'Réussie', close: 'Presque', later: 'Pas encore' }

/** The level found by the last quick test, with a way back to its answers. */
function LevelRow({ content, app }: { content: CourseContent; app: AppState }) {
  const { course } = content
  const test = lastTest(app.attempts, course.id)
  const { estimate } = estimateLevel(content, test)
  const possible = course.skills.some((k) => canAssess(content, k.id))
  return (
    <>
      {content.assessments?.map((bank) => {
        const run = finishedRun(bank, assessmentRuns(app.attempts, course.id, bank.level))
        const result = run && assessmentResult(bank, run)
        return (
          <li key={bank.level}>
            <a href={`#level/${course.id}/${bank.level}`}>
              <span>
                <b>{assessmentName(content, bank.level)}</b>
                <small>{result ? `${VERDICTS[result.verdict]}, ${result.right} sur ${result.asked}, ${shortDate(dayOf(run.answers.at(-1)!.at))}` : `${bank.parts.reduce((n, p) => n + p.ask, 0)} questions, pour savoir ${assessmentAim(content, bank.level)}`}</small>
              </span>
              <Icon name="next" />
            </a>
          </li>
        )
      })}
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
