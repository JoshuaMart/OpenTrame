import { assessmentDue, checkpointOf, courseProgress, hasWords, missedWords, wordOf } from '@opentrame/progress'
import type { Lesson } from '@opentrame/schema'
import { CoachContext, Icon, MicContext, partsOf, SpeechContext, Stage, StateMark, StepView } from '@opentrame/ui'
import { useMemo, useRef, useState } from 'react'
import { type AppState, type Session } from './app.ts'
import { coachWith } from './coach.ts'
import { conversationOf } from './conversation.tsx'
import { mic } from './mic.ts'
import { CoachOffer } from './pronunciation.tsx'
import { assessmentName, chapterFor, chapterSummary, nameOf, stageName, Steps, Title, Track, usePlace } from './screens.tsx'
import { useSpeech } from './speech.ts'
import { cheerOf, episodeOf, nextOf, stagingOf } from './staging.ts'
import { REPOSITORY } from './update.ts'
import { HELD, heldOf, plural, whenIs } from './words.ts'

function reportUrl(courseId: string, lessonId: string, stepId: string) {
  const place = `${courseId} / ${lessonId} / ${stepId}`
  return `${REPOSITORY}/issues/new?${new URLSearchParams({ title: `Erreur dans ${place}`, body: `Exercice : ${place}\n\nCe qui ne va pas :\n` })}`
}

/** A small badge: the scene stays whole, and who wrote the lesson is one touch away. */
function About({ lesson, report }: { lesson: Lesson; report: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className="badge" aria-label={lesson.ai ? 'Leçon écrite avec l’IA, en savoir plus' : 'À propos de cette leçon'} onClick={() => dialog.current?.showModal()}>
        <span aria-hidden="true">{lesson.ai ? 'IA' : 'i'}</span>
      </button>
      <dialog ref={dialog} aria-labelledby="about-title" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <h2 id="about-title">{lesson.ai ? 'Écrite avec l’IA' : 'À propos de cette leçon'}</h2>
        <p>{lesson.reviewers.length ? 'Une personne l’a relue.' : 'Personne ne l’a encore relue.'} Si quelque chose vous paraît faux, vous pouvez le signaler.</p>
        <button type="button" className="primary" autoFocus onClick={() => dialog.current?.close()}>Continuer la leçon</button>
        <a className="secondary" href={report} target="_blank" rel="noreferrer">Signaler une erreur</a>
      </dialog>
    </>
  )
}

export function Doing({ session, app }: { session: Session; app: AppState }) {
  const { content, parts } = session
  const { course, lessons } = content
  const [at, setAt] = useState(0)
  /** Reply of the dialogue, or question on the text. */
  const [part, setPart] = useState(0)
  /** Result of the first try of each exercise, and of each word in a list. */
  const [results, setResults] = useState<Record<string, boolean>>({})
  const places = parts.flatMap((part) => part.steps.map((s) => ({ ...s, part })))
  const place = places[at]
  const lesson = lessons.find((l) => l.id === place?.lessonId)
  const step = lesson?.steps.find((s) => s.id === place?.stepId)
  const scene = lesson && step ? stagingOf(content, chapterFor(content, place!.part), lesson.id, step.id) : episodeOf(content, chapterFor(content, parts.at(-1)!))
  usePlace(scene.place)
  const speech = useSpeech(course.targetLanguage)
  /* What it hears was measured in English only. */
  const coach = useMemo(() => (app.voiceKey && course.targetLanguage === 'en' ? coachWith(app.voiceKey) : null), [app.voiceKey, course.targetLanguage])
  if (!place || !lesson || !step) return <Finished session={session} app={app} results={Object.values(results)} />

  const id = `${lesson.id}/${step.id}`
  const isReview = place.part.type === 'review'
  const chapter = chapterFor(content, place.part)
  const parted = places.map((p) => partsOf(lessons.find((l) => l.id === p.lessonId)!.steps.find((s) => s.id === p.stepId)!))
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
  const here = sum(parted.slice(0, at)) + part
  const total = sum(parted)
  const quit = <a className="back" href={`#${session.from}`}><Icon name="close" />Quitter</a>
  if (step.type === 'speaking' && course.targetLanguage === 'en' && mic && !app.voiceKey && !app.profile.coachOffered)
    return <main className="page doing offer"><div className="bar">{quit}</div><CoachOffer app={app} staging={stagingOf(content, chapter, lesson.id, step.id)} /></main>
  /* The board and its correction need the room: the title of the lesson is only read aloud. */
  const onBoard = step.type.startsWith('chess-')
  return (
    <main className={`page doing${onBoard ? ' on-board' : ''}`}>
      <div className="bar">
        {quit}
        <span className="where">
          <span className="hidden">Étape </span>{here + 1} sur {total}
          <About key={lesson.id} lesson={lesson} report={reportUrl(course.id, lesson.id, step.id)} />
        </span>
      </div>
      <Track at={here} total={total} />
      {/* A lesson was chosen a moment ago: its episode and its number take room, and help nobody answer. A review says why it asks. */}
      {!onBoard && isReview && step.type !== 'dialogue' && <p className="ep">{place.part.reason.kind === 'checkpoint' || place.part.reason.kind === 'training' ? nameOf(content, place.part) : 'Révision'}</p>}
      <div className={step.type === 'dialogue' || step.type === 'listening' || onBoard ? 'hidden' : undefined}><Title key={at}>{lesson.title}</Title></div>
      <MicContext value={mic}>
      <CoachContext value={coach}>
      <SpeechContext value={speech}>
        <StepView
          key={id}
          step={step}
          lang={course.targetLanguage}
          words={place.words}
          known={isReview && (step.type !== 'speaking' || app.attempts.some((a) => a.courseId === course.id && a.lessonId === lesson.id && a.stepId === step.id && a.correct))}
          staging={stagingOf(content, chapter, lesson.id, step.id)}
          nextLabel={at === places.length - 1 ? 'Terminer' : 'Continuer'}
          onPart={setPart}
          onNext={() => { setAt(at + 1); setPart(0) }}
          onAnswer={(a) => {
            /* Read instead of heard, or only repeated: neither a success nor a mistake. */
            const silent = step.type === 'speaking' || ((step.type === 'listening' || step.type === 'sounds') && a.assisted)
            if (a.words) {
              const first = a.correct ? a.words.map((w) => [`${id}/${w}`, true] as const) : [[`${id}/${wordOf(a)}`, false] as const]
              setResults({ ...Object.fromEntries(first), ...results })
            } else if (results[id] === undefined && !silent) setResults({ ...results, [id]: a.correct && !a.assisted })
            app.record({
              ...a,
              courseId: course.id,
              skillId: place.part.skillId,
              lessonId: lesson.id,
              stepId: step.id,
              source: place.part.type,
            })
          }}
        />
      </SpeechContext>
      </CoachContext>
      </MicContext>
    </main>
  )
}

/** The words to work on, by name: the rest of the list is not in doubt. */
export const Missed = ({ words, lang }: { words: readonly string[]; lang: string | undefined }) =>
  words.length > 0 && <small className="missed">{words.length > 1 ? 'Mots à retravailler' : 'Mot à retravailler'}{'\u00a0: '}<span lang={lang}>{words.join(', ')}</span></small>

/** What moved, what comes back, and what follows: going on never needs the home screen. */
function Finished({ session, app, results }: { session: Session; app: AppState; results: boolean[] }) {
  const { content, parts } = session
  const { course, lessons } = content
  const main = parts.at(-1)!
  const training = main.reason.kind === 'training'
  const chapter = chapterFor(content, main)
  const review = main.reason.kind === 'checkpoint' ? checkpointOf(content, app.attempts, chapter.id) : null
  /* A scene was just played, or the episode is over: time to use it for real. */
  const played = main.type === 'lesson' && main.steps.some(({ lessonId, stepId }) => lessons.find((l) => l.id === lessonId)!.steps.find((s) => s.id === stepId)!.type === 'dialogue')
  const conversation = review || played ? conversationOf(content, chapter) : undefined
  const progress = courseProgress(content, app.attempts)
  const skills = [...new Set(parts.map((p) => p.skillId))].map((id) => ({ ...course.skills.find((s) => s.id === id)!, ...progress.get(id)! }))
  const { done, line, steps } = chapterSummary(content, app, chapter)
  const next = app.next(content)
  const following = next.at(-1)
  const goesOn = following && (following.type === 'lesson' || following.reason.kind === 'due' || following.reason.kind === 'checkpoint')
  const check = assessmentDue(content, app.attempts, app.profile.chapter[course.id])
  const right = results.filter(Boolean).length
  const last = main.steps.at(-1)!.lessonId
  const episode = episodeOf(content, chapter)
  /* The story only goes on if the next lesson does: not after a lesson picked from another episode. */
  const after = goesOn ? episodeOf(content, chapterFor(content, following)).number - episode.number : -1
  const suite = main.type === 'lesson' && (after === 0 || after === 1) ? nextOf(content, last) : null
  return (
    <main>
      <Stage place={episode.place} look={episode.look} mood="grin" bubble={results.length ? cheerOf(content, 'ends', right / results.length) : null} />
      <div className="page">
        <p className="ep">{training ? course.title : main.reason.kind === 'checkpoint' ? nameOf(content, main) : `Épisode ${episode.number} · ${episode.title}`}</p>
        <Title>{training ? 'Entraînement terminé' : main.type === 'review' ? 'Révision terminée' : done === line.total ? 'Épisode terminé' : 'Leçon terminée'}</Title>
        {main.type === 'lesson' && <p className="place"><Steps steps={steps} />{plural(done, 'leçon faite', 'leçons faites')} sur {line.total} dans cet épisode</p>}
        {main.type === 'lesson' && <p className="lead">{lessons.find((l) => l.id === last)!.title}</p>}
        {results.length > 0 && <p>{plural(right, 'bonne réponse', 'bonnes réponses')} sur {results.length} du premier coup{parts.length > 1 && main.type === 'lesson' && ', révisions comprises'}.</p>}
        {review?.stage && review.state === 'done' && <p className="lead">Vous avez fait toutes les leçons {course.stages ? `de l’étape « ${stageName(content, chapter.level)} »` : chapter.level ? `de niveau ${chapter.level}` : 'du cours'}.</p>}
        {suite && <p className="lead"><b>À suivre…</b> {suite}</p>}
        <div className="stack">
          {training ? (
            <>
              <a className="primary" href={`#${session.from}`}>Choisir un autre exercice</a>
              <a className="secondary" href="#">Revenir au parcours</a>
            </>
          ) : check ? (
            <>
              <a className="primary" href={`#level/${course.id}/${check.level}`}><span>{assessmentName(content, check.level)}</span><Icon name="go" /></a>
              <a className="secondary" href="#">C’est tout pour aujourd’hui</a>
            </>
          ) : goesOn ? (
            <>
              <button type="button" className="primary" onClick={() => app.begin(content, next)}>
                <span>{suite && following.type === 'lesson' ? 'La suite' : 'Continuer'}</span>
                <small>{nameOf(content, following)}</small>
                <Icon name="go" />
              </button>
              {conversation && <a className="secondary" href={`#talk/${course.id}/${chapter.id}`}><Icon name="talk" />{conversation.title}</a>}
              <a className="secondary" href="#">C’est tout pour aujourd’hui</a>
            </>
          ) : (
            <>
              <a className="primary" href="#">Revenir au parcours</a>
              {conversation && <a className="secondary" href={`#talk/${course.id}/${chapter.id}`}><Icon name="talk" />{conversation.title}</a>}
            </>
          )}
        </div>
        <h2>Ce que vous avez travaillé</h2>
        <ul className="states">
          {skills.map((s) => (
            <li key={s.id}>
              <span className="tint"><StateMark state={s.state} /></span>
              <p><b>{s.title}</b> {HELD[heldOf(s)]}{s.due && `, à revoir ${whenIs(s.due, app.day)}`}<Missed words={missedWords(content, app.attempts, s.id)} lang={course.targetLanguage} /></p>
            </li>
          ))}
        </ul>
        {skills.some((s) => s.state === 'fragile') && <p className="muted">Trois réussites de suite, sur deux jours, et ce sera acquis.{skills.some((s) => s.state === 'fragile' && hasWords(content, s.id)) && ' Pour un mot, deux suffisent.'}</p>}
        <a className="secondary quiet" href="#progress"><Icon name="progress" />Voir toute ma progression</a>
      </div>
    </main>
  )
}
