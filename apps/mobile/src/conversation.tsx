import { chapterOf, chaptersOf, lessonActivity, type Chapter, type CourseContent } from '@opentrame/progress'
import { CoachContext, Icon, Listen, MicContext, Replay, SpeechContext, Stage, useTalk, type Take } from '@opentrame/ui'
import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { contentOf, go, type AppState } from './app.ts'
import { CoachProblem } from './coach.ts'
import { CONVERSATIONS, type Scene } from './conversations.ts'
import { mic } from './mic.ts'
import { partnerWith, turnsOf, type Correction, type Line } from './partner.ts'
import { Facts, KeyForm } from './pronunciation.tsx'
import { Home, Title, usePlace } from './screens.tsx'
import { useSpeech } from './speech.ts'
import { episodeOf, faceOf, stagingOf, type Episode } from './staging.ts'

export const conversationOf = ({ course }: CourseContent, chapter: Chapter): Scene | undefined => CONVERSATIONS[course.id]?.[chapter.id]

/** Address: `talk/<course>/<skill>`, any skill of the chapter, then `/scenes` when it was opened from the list of scenes. Nothing said here is saved, nor changes what is known. */
export function Conversation({ route, app }: { route: string; app: AppState }) {
  const [courseId = '', skillId = '', from] = route.split('/')
  const content = contentOf(courseId)
  const chapter = content && chapterOf(content, skillId)
  const scene = content && chapter && conversationOf(content, chapter)
  usePlace(scene?.place ?? null)
  const speech = useSpeech(content?.course.targetLanguage)
  const [mode, setMode] = useState<'intro' | 'key' | 'talk' | 'replay'>('intro')
  const [lines, setLines] = useState<Line[] | null>(null)
  const [done, setDone] = useState<string[]>([])
  if (!content || !chapter || !scene) return <Home app={app} />
  const episode = { ...episodeOf(content, chapter), place: scene.place, look: faceOf(content, scene.who) }
  const back = from === 'scenes' ? `scenes/${courseId}` : `chapter/${courseId}/${chapter.id}`
  const quit = <div className="bar"><a className="back" href={`#${back}`}><Icon name="close" />Quitter</a></div>

  if (mode === 'replay') {
    const [lessonId = '', stepId = ''] = scene.replay.split('/')
    const step = content.lessons.find((l) => l.id === lessonId)?.steps.find((s) => s.id === stepId)
    if (step?.type !== 'dialogue') return <Home app={app} />
    return (
      <main className="page doing">
        {quit}
        <div className="hidden"><Title>{scene.title}</Title></div>
        <MicContext value={mic}><CoachContext value={null}><SpeechContext value={speech}>
          <Replay step={step} lang={content.course.targetLanguage} nextLabel="Terminer" staging={stagingOf(content, chapter, lessonId, stepId)} onNext={() => go(back)} />
        </SpeechContext></CoachContext></MicContext>
      </main>
    )
  }
  if (mode === 'talk' && app.voiceKey)
    return (
      <SpeechContext value={speech}>
        {lines ? (
          <Review lines={lines} done={done} scene={scene} content={content} chapter={chapter} app={app} voiceKey={app.voiceKey} episode={episode} back={back} onAgain={() => { setLines(null); setDone([]) }} />
        ) : (
          <main className="page doing talking">
            {quit}
            <Talk scene={scene} content={content} chapter={chapter} voiceKey={app.voiceKey} episode={episode} onEnd={(all, reached) => { setLines(all); setDone(reached) }} />
          </main>
        )}
      </SpeechContext>
    )
  const replay = <button type="button" className="secondary" onClick={() => setMode('replay')}>Rejouer une scène sans IA</button>
  if (mode === 'key' && !app.voiceKey)
    return (
      <main className="page doing offer">
        {quit}
        <Title key="key">Parler avec une IA</Title>
        <Facts />
        <KeyForm app={app} />
        {replay}
      </main>
    )
  return (
    <main className="page doing offer">
      {quit}
      <Stage fit place={episode.place} look={episode.look} />
      <Title key="intro">{scene.title}</Title>
      <p>{scene.text}</p>
      <Aims scene={scene} done={[]} />
      {app.voiceKey && mic && <p className="muted fine">Une IA joue le personnage, et peut se tromper. Votre voix part chez OpenAI, qui facture l’usage sur votre compte. Rien ne change votre progression.</p>}
      {!mic && <p className="muted fine">Cet appareil n’a pas de micro utilisable. Vous pouvez rejouer une scène de l’épisode.</p>}
      <div className="stack">
        {mic && (app.voiceKey ? <button type="button" className="primary" onClick={() => setMode('talk')}>Commencer</button> : <button type="button" className="primary" onClick={() => setMode('key')}>Parler avec une IA</button>)}
        {replay}
      </div>
    </main>
  )
}

const Aims = ({ scene, done }: { scene: Scene; done: readonly string[] }) => (
  <ul className="aims" aria-label="À faire pendant la conversation">
    {scene.aims.map((a) => (
      <li key={a.id} className={done.includes(a.id) ? 'reached' : undefined}>
        <i aria-hidden="true">{done.includes(a.id) && <Icon name="check" />}</i>
        <span>{a.text}{done.includes(a.id) && <span className="hidden">, fait</span>}</span>
      </li>
    ))}
  </ul>
)

const reasonOf = (e: unknown) => {
  if (!(e instanceof CoachProblem)) console.error(e)
  return e instanceof CoachProblem ? e.message : 'La réponse n’est pas arrivée.'
}

/** Words taught in the chapter: the other person may use them. */
const wordsOf = (content: CourseContent, chapter: Chapter) =>
  content.course.skills
    .filter((s) => chapter.skills.includes(s.id))
    .flatMap((s) => s.lessons)
    .flatMap((id) => content.lessons.find((l) => l.id === id)!.steps)
    .flatMap((s) => (s.type === 'words' ? s.words.map((w) => w.text) : []))

const MET = 60
/** Sentences of the scenes and of the rules, up to this chapter. The latest ones, which are the closest to the scene. */
const knownIn = (content: CourseContent, chapter: Chapter) => {
  const path = chaptersOf(content)
  const steps = path
    .slice(0, path.findIndex((c) => c.id === chapter.id) + 1)
    .flatMap((c) => c.skills)
    .flatMap((id) => content.course.skills.find((s) => s.id === id)!.lessons)
    .flatMap((id) => content.lessons.find((l) => l.id === id)!.steps)
  const met = steps.flatMap((s) =>
    s.type === 'dialogue' ? s.lines.map((l) => (l.kind === 'said' ? l.text : l.options.find((o) => o.correct)!.text))
    : s.type === 'explanation' ? (s.examples ?? []).map((e) => e.text)
    : [])
  return [...new Set(met)].slice(-MET)
}

/** One turn at a time: they speak, the learner holds the button and answers. */
function Talk({ scene, content, chapter, voiceKey, episode, onEnd }: { scene: Scene; content: CourseContent; chapter: Chapter; voiceKey: string; episode: Episode; onEnd: (lines: Line[], done: string[]) => void }) {
  const lang = content.course.targetLanguage
  const speech = useContext(SpeechContext)
  const partner = useMemo(() => partnerWith(voiceKey), [voiceKey])
  const brief = useMemo(() => ({ scene, level: chapter.level ?? 'A1', words: wordsOf(content, chapter), known: knownIn(content, chapter) }), [scene, content, chapter.id])
  const [lines, setLines] = useState<Line[]>([{ who: 'them', text: scene.opening.text, translation: scene.opening.translation }])
  const [idea, setIdea] = useState(scene.opening.idea)
  const [done, setDone] = useState<string[]>([])
  const [over, setOver] = useState(false)
  const [message, setMessage] = useState('')
  const [thinking, setThinking] = useState(false)
  const [problem, setProblem] = useState('')
  const [blocked, setBlocked] = useState(false)
  const unhelped = { translated: false, idea: Boolean(scene.guided) }
  const [help, setHelp] = useState(unhelped)
  /** What was said and not answered yet: after a failure, it is sent again without speaking again. */
  const waiting = useRef<Take | null>(null)
  const asking = useRef<AbortController | null>(null)
  const them = lines.findLast((l) => l.who === 'them')!
  const me = lines.findLast((l) => l.who === 'me')
  const turns = lines.filter((l) => l.who === 'me').length

  useEffect(() => {
    speech?.say(them.text, episode.look.voice).catch(console.error)
    return () => speech?.stop()
  }, [speech, them])

  const send = async (take: Take) => {
    asking.current?.abort()
    const mine = (asking.current = new AbortController())
    if (waiting.current !== take) waiting.current?.forget()
    waiting.current = take
    setMessage('')
    setProblem('')
    setThinking(true)
    try {
      const last = turns + 1 >= turnsOf(scene)
      const reply = await partner.answer(brief, lines, done, last, await take.sound(), mine.signal)
      if (mine.signal.aborted) return
      take.forget()
      waiting.current = null
      if (reply.heard) {
        setLines([...lines, { who: 'me', text: reply.heard }, { who: 'them', text: reply.text, translation: reply.translation }])
        setIdea(reply.idea)
        setDone(reply.done)
        setHelp(unhelped)
        setOver(last || reply.done.length === scene.aims.length)
      } else setMessage('On n’a rien compris. Parlez un peu plus près du téléphone.')
    } catch (e) {
      if (mine.signal.aborted) return
      setProblem(reasonOf(e))
    }
    setThinking(false)
  }
  const talk = useTalk({
    mic,
    say: setMessage,
    onStart: () => {
      speech?.stop()
      setProblem('')
    },
    onTake: (own) => (own ? void send(own) : setMessage('On n’a rien entendu. Parlez un peu plus près du téléphone.')),
    onFail: () => {
      setMessage('')
      setBlocked(true)
    },
  })
  useEffect(() => {
    /* The app goes to the background: the microphone closes, and nobody speaks. */
    const leave = () => {
      if (document.visibilityState !== 'hidden') return
      talk.cancel()
      speech?.stop()
      setMessage('')
    }
    document.addEventListener('visibilitychange', leave)
    return () => document.removeEventListener('visibilitychange', leave)
  }, [speech])
  useEffect(() => () => {
    talk.cancel()
    asking.current?.abort()
    waiting.current?.forget()
  }, [])

  const end = () => onEnd(lines, done)
  return (
    <>
      <div className="hidden"><Title>{scene.title}</Title></div>
      <Stage fit place={episode.place} look={episode.look} mood={over ? 'grin' : thinking ? 'smile' : 'talk'} bubble={{ text: them.text, lang, action: <Listen text={them.text} lang={lang} by={episode.look.voice} brief /> }} />
      {help.translated && <p className="muted">{them.translation}</p>}
      {me && <p className="muted fine">Vous avez dit : «{'\u00a0'}<span lang={lang}>{me.text}</span>{'\u00a0'}»</p>}
      <Aims scene={scene} done={done} />
      <div className="turn">
        {thinking ? (
          <p className="analysing" role="status"><span className="spinner" aria-hidden="true" />On vous répond…</p>
        ) : (
          <p className="muted" role="status">{blocked ? 'Le micro ne s’ouvre pas. Vérifiez l’autorisation dans les réglages du téléphone.' : message}</p>
        )}
        {problem && (
          <div className="coach-problem" role="alert">
            <p>{problem}</p>
            <button type="button" className="link" onClick={() => waiting.current && void send(waiting.current)}>Envoyer de nouveau</button>
          </div>
        )}
        {over ? (
          <button type="button" className="primary" autoFocus onClick={end}>Voir le bilan</button>
        ) : (
          <>
            {help.idea && idea && <p className="hint"><Icon name="hint" /><span lang={lang}>{idea}</span></p>}
            {!thinking && (
              <button type="button" className={`primary talk${talk.held ? ' pressed' : ''}`} aria-disabled={talk.state === 'opening'} {...talk.button}>
                <Icon name={talk.state === 'record' && !talk.held ? 'stop' : 'mic'} />{talk.label ?? (mic!.known() ? 'Maintenir pour parler' : 'Parler')}
              </button>
            )}
            {talk.state === 'record' && <div className="mic-level" aria-hidden="true"><i style={{ width: `${Math.min(100, Math.sqrt(talk.level) * 250)}%` }} /></div>}
            {!talk.busy && !thinking && (
              <>
                {talk.tapped && <button type="button" className="link" onClick={() => void talk.record()}>Parler sans rester appuyé</button>}
                <div className="pair">
                  <button type="button" className="secondary" disabled={help.translated} onClick={() => setHelp((h) => ({ ...h, translated: true }))}>Traduire</button>
                  <button type="button" className="secondary" disabled={help.idea} onClick={() => setHelp((h) => ({ ...h, idea: true }))}><Icon name="hint" />Une idée</button>
                </div>
                {turns > 0 && <button type="button" className="link" onClick={end}>Arrêter et voir le bilan</button>}
              </>
            )}
          </>
        )}
      </div>
    </>
  )
}

/** What was done, then the few sentences worth saying better. A rule is never explained here: the lesson does it. */
function Review({ lines, done, scene, content, chapter, app, voiceKey, episode, back, onAgain }: { lines: Line[]; done: string[]; scene: Scene; content: CourseContent; chapter: Chapter; app: AppState; voiceKey: string; episode: Episode; back: string; onAgain: () => void }) {
  const { course, lessons } = content
  const lang = course.targetLanguage
  const [found, setFound] = useState<Correction[] | { problem: string } | null>(null)
  const [tries, setTries] = useState(0)
  /* The lessons that a mistake can lead to: with a sentence to complete, and already on the path. */
  const skills = useMemo(() => {
    const path = chaptersOf(content)
    const before = path.slice(0, path.findIndex((c) => c.id === chapter.id) + 1).flatMap((c) => c.skills)
    return course.skills.filter((s) => before.includes(s.id) && s.lessons.some((id) => lessons.find((l) => l.id === id)!.steps.some((step) => step.type === 'gap-choice')))
  }, [content, chapter.id])
  useEffect(() => {
    const mine = new AbortController()
    setFound(null)
    partnerWith(voiceKey).correct(lines, chapter.level ?? 'A1', skills, mine.signal).then(setFound, (e: unknown) => { if (!mine.signal.aborted) setFound({ problem: reasonOf(e) }) })
    return () => mine.abort()
  }, [tries])
  const lessonFor = (id: string) => {
    const skill = skills.find((s) => s.id === id)
    const activity = skill && lessonActivity(content, app.attempts, skill.lessons[0]!)
    return activity ? <button type="button" className="link" onClick={() => app.begin(content, [activity])}>Revoir «{'\u00a0'}{skill.title}{'\u00a0'}»</button> : null
  }
  return (
    <main>
      <Stage place={episode.place} look={episode.look} mood="grin" />
      <div className="page">
        <p className="ep">Épisode {episode.number} · {episode.title}</p>
        <Title key="review">{done.length === scene.aims.length ? 'Vous vous êtes fait comprendre' : 'Conversation terminée'}</Title>
        <Aims scene={scene} done={done} />
        <h2>À mieux dire</h2>
        {!found ? (
          <p className="analysing" role="status"><span className="spinner" aria-hidden="true" />On relit vos phrases…</p>
        ) : 'problem' in found ? (
          <div className="coach-problem" role="alert">
            <p>{found.problem}</p>
            <button type="button" className="link" onClick={() => setTries(tries + 1)}>Réessayer</button>
          </div>
        ) : found.length ? (
          <>
            <ul className="better">
              {found.map((c) => (
                <li key={c.said}>
                  <small>Vous avez dit : «{'\u00a0'}<span lang={lang}>{c.said}</span>{'\u00a0'}»</small>
                  <div><b lang={lang}>{c.better}</b><Listen text={c.better} lang={lang} /></div>
                  {c.skillId && lessonFor(c.skillId)}
                </li>
              ))}
            </ul>
            <p className="muted fine">L’IA peut se tromper, ou avoir mal entendu.</p>
          </>
        ) : (
          <p>Aucune erreur à reprendre.</p>
        )}
        <details className="transcript">
          <summary>Relire et traduire<Icon name="down" /></summary>
          <ol>
            {lines.map((l, i) => (
              <li key={i} className={l.who === 'me' ? 'mine' : undefined}>
                <div>
                  {l.who === 'me' && <small>Vous</small>}
                  <b lang={lang}>{l.text}</b>
                  {l.translation && <span>{l.translation}</span>}
                </div>
                <Listen text={l.text} lang={lang} by={l.who === 'them' ? episode.look.voice : undefined} />
              </li>
            ))}
          </ol>
        </details>
        <div className="stack">
          <a className="primary" href={`#${back}`}>{back.startsWith('scenes/') ? 'Choisir une autre conversation' : 'Revenir à l’épisode'}</a>
          <button type="button" className="secondary" onClick={onAgain}>Recommencer la conversation</button>
        </div>
      </div>
    </main>
  )
}
