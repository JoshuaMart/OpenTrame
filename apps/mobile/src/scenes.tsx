import { finishedDialogues, type CourseContent } from '@libreanglais/progress'
import type { StepOf } from '@libreanglais/schema'
import { CoachContext, Icon, MicContext, partsOf, Portrait, Replay, SpeechContext } from '@libreanglais/ui'
import { useMemo, useState } from 'react'
import { contentOf, go, type AppState } from './app.ts'
import { coachWith } from './coach.ts'
import { conversationOf } from './conversation.tsx'
import { mic } from './mic.ts'
import { Back, Home, Title, Track, usePlace } from './screens.tsx'
import { useSpeech } from './speech.ts'
import { episodeOf, faceOf, stagingOf } from './staging.ts'

type Dialogue = StepOf<'dialogue'>
const lessonOf = (content: CourseContent, id: string) => content.lessons.find((l) => l.id === id)!

/** Address: `scenes/<course>`. By episode: a free conversation with an AI, then the dialogues already played, to say them aloud from memory. */
export function Scenes({ route, app }: { route: string; app: AppState }) {
  const content = contentOf(route)
  if (!content) return <Home app={app} />
  const all = finishedDialogues(content, app.attempts)
  const chapters = [...new Map(all.map((d) => [d.chapter.id, d.chapter])).values()]
  return (
    <main className="page">
      <Back to="practice">S’entraîner</Back>
      <Title>Conversation</Title>
      <p>{all.length ? 'Parlez librement avec une IA, ou rejouez à voix haute une scène que vous connaissez.' : 'Vos scènes viendront ici après votre première leçon avec un dialogue.'}</p>
      {chapters.map((chapter) => {
        const episode = episodeOf(content, chapter)
        const free = conversationOf(content, chapter)
        return (
          <section key={chapter.id} className="stack">
            <h2>Épisode {episode.number} · {episode.title}</h2>
            <ul className="rows">
              {free && (
                <li>
                  <a href={`#talk/${content.course.id}/${chapter.id}/scenes`}>
                    <Portrait look={faceOf(content, free.who)} />
                    <span><b>{free.title}</b><small>Vous répondez ce que vous voulez, avec une IA</small></span>
                    <Icon name="next" />
                  </a>
                </li>
              )}
              {all.filter((d) => d.chapter.id === chapter.id).map(({ lessonId, stepId }) => {
                const lesson = lessonOf(content, lessonId)
                const step = lesson.steps.find((s): s is Dialogue => s.id === stepId && s.type === 'dialogue')!
                const speaker = step.lines.find((l) => l.kind === 'said')?.speaker ?? ''
                return (
                  <li key={`${lessonId}/${stepId}`}>
                    <a href={`#scene/${content.course.id}/${lessonId}/${stepId}`}>
                      <Portrait look={stagingOf(content, chapter, lessonId, stepId).lookOf(speaker)} />
                      <span><b>{lesson.title}</b><small>{step.context}</small></span>
                      <Icon name="next" />
                    </a>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </main>
  )
}

/** Address: `scene/<course>/<lesson>/<step>`. Nothing is saved. With a key, each reply is listened to, as in a lesson. */
export function ScenePage({ route, app }: { route: string; app: AppState }) {
  const [courseId = '', lessonId = '', stepId = ''] = route.split('/')
  const content = contentOf(courseId)
  const lang = content?.course.targetLanguage
  const found = content && finishedDialogues(content, app.attempts).find((d) => d.lessonId === lessonId && d.stepId === stepId)
  const staging = found && stagingOf(content, found.chapter, lessonId, stepId)
  usePlace(staging?.place ?? null)
  const speech = useSpeech(lang)
  const [turn, setTurn] = useState(0)
  const coach = useMemo(() => (app.voiceKey && lang === 'en' ? coachWith(app.voiceKey) : null), [app.voiceKey, lang])
  if (!found || !staging) return <Home app={app} />
  const lesson = lessonOf(content, lessonId)
  const step = lesson.steps.find((s): s is Dialogue => s.id === stepId && s.type === 'dialogue')!
  const back = `scenes/${courseId}`
  return (
    <main className="page doing">
      <div className="bar"><a className="back" href={`#${back}`}><Icon name="close" />Quitter</a><span><span className="hidden">Réplique </span>{turn + 1} sur {partsOf(step)}</span></div>
      <Track at={turn} total={partsOf(step)} />
      <div className="hidden"><Title>{lesson.title}</Title></div>
      <MicContext value={mic}><CoachContext value={coach}><SpeechContext value={speech}>
        <Replay step={step} lang={lang} nextLabel="Terminer" staging={staging} onPart={setTurn} onNext={() => go(back)} />
      </SpeechContext></CoachContext></MicContext>
    </main>
  )
}
