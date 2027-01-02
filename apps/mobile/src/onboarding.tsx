import { chaptersOf, chapterSteps, mostQuestions, stagesOf, type Chapter } from '@libreanglais/progress'
import { Icon, Portrait, Stage, STATE_NAMES, StateMark, type Place } from '@libreanglais/ui'
import { useRef, type ReactNode } from 'react'
import { COURSE, go, type AppState } from './app.ts'
import { assessmentName, Back, stageName, Title, usePlace } from './screens.tsx'
import { episodeOf, heldOf, introOf, mistakeOf, pitchOf, tourOf } from './staging.ts'
import { plural } from './words.ts'

const intro = introOf(COURSE)

interface Slide {
  title: string
  text: string
  /** Its colour goes with the picture. */
  place: Place | null
  picture: ReactNode
}

/** What the course looks like: one real exchange. */
function example(): Slide[] {
  const tour = tourOf(COURSE)
  if (!tour) return []
  const { title, text, step, staging } = tour
  if (step.type !== 'dialogue') return []
  const [said, reply] = step.lines
  if (said?.kind !== 'said' || reply?.kind !== 'reply') return []
  const lang = COURSE.course.targetLanguage
  return [{
    title,
    text,
    place: staging.place,
    picture: (
      <>
        <Stage place={staging.place} look={staging.lookOf(said.speaker)} bubble={{ name: said.speaker, text: said.text, lang }} />
        <p className="reply"><small>Vous</small><span lang={lang}>{reply.options.find((o) => o.correct)!.text}</span></p>
      </>
    ),
  }]
}

const found = mistakeOf(COURSE)

/** A mistake taken from a lesson, with the answer it gets. */
function mistake(): Slide[] {
  if (!found) return []
  return [{
    title: 'On vous explique vos erreurs',
    text: 'Vous savez pourquoi ce n’était pas ça, puis vous réessayez.',
    place: found.staging.place,
    picture: (
      <>
        <Stage place={found.staging.place} look={found.staging.lookOf(found.speaker)} mood="huh" bubble={{ name: found.speaker, text: found.staging.react(found.reply), lang: found.lang }} />
        <div className="note">
          <b><span className="sign-mark"><Icon name="cross" /></span><span lang={found.lang}>{found.reply}</span></b>
          <p>{found.feedback}</p>
        </div>
      </>
    ),
  }]
}

const STATES = ['mastered', 'fragile', 'unseen'] as const

/** The person of the mistake, after the right answer this time, and what is now known. Without a mistake, the one who welcomes. */
function known(): Slide {
  const { place, look, bubble } = found
    ? { place: found.staging.place, look: found.staging.lookOf(found.speaker), bubble: found.then ? { name: found.speaker, text: found.then, lang: found.lang } : null }
    : intro
  return {
    title: 'Vous voyez ce que vous savez',
    text: 'Ce qui reste à confirmer revient les jours suivants, jusqu’à ce que ce soit acquis.',
    place,
    picture: (
      <>
        <Stage place={place} look={look} mood="grin" bubble={bubble} />
        <ul className="known">
          {STATES.map((state, i) => (
            <li key={state}><StateMark state={state} /><b>{COURSE.course.skills[i]!.title}</b><small>{STATE_NAMES[state]}{state === 'fragile' && ' demain'}</small></li>
          ))}
        </ul>
      </>
    ),
  }
}

const SLIDES: Slide[] = [
  {
    title: `Apprenez ${pitchOf(COURSE).subject}`,
    text: 'LibreAnglais est une application gratuite, avec des leçons courtes à faire quand vous voulez. Il n’y a ni compte à créer, ni publicité.',
    place: intro.place,
    picture: <Stage place={intro.place} look={intro.look} mood="grin" bubble={intro.bubble} />,
  },
  ...example(),
  ...mistake(),
  known(),
]

/** What the app is, before any choice. Can be skipped, and seen again from the settings. */
export function Tour({ at, app }: { at: number; app: AppState }) {
  const slide = SLIDES[at - 1] ?? SLIDES[0]!
  usePlace(slide.place)
  const now = SLIDES.indexOf(slide) + 1
  const last = now === SLIDES.length
  const end = app.active ? 'settings' : 'welcome'
  const from = useRef<{ x: number; y: number } | null>(null)
  const next = () => go(last ? end : `intro/${now + 1}`)
  return (
    <main
      className="tour"
      onTouchStart={(e) => { from.current = e.touches.length === 1 ? { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY } : null }}
      onTouchEnd={(e) => {
        if (!from.current) return
        const x = e.changedTouches[0]!.clientX - from.current.x
        const y = e.changedTouches[0]!.clientY - from.current.y
        if (Math.abs(x) < 60 || Math.abs(x) < 2 * Math.abs(y)) return
        if (x < 0) next()
        else if (now > 1) go(`intro/${now - 1}`)
      }}
    >
      <div className="shot" key={now}>{slide.picture}</div>
      <div className="page">
        <p className="dots"><span className="hidden">Écran {now} sur {SLIDES.length}</span>{SLIDES.map((s) => <i key={s.title} aria-hidden="true" className={s === slide ? 'on' : undefined} />)}</p>
        <Title key={now}>{slide.title}</Title>
        <p>{slide.text}</p>
      </div>
      <div className="onward">
        {!last && <a className="link" href={`#${end}`}>Passer</a>}
        <button type="button" className="primary" onClick={next}>{!last ? 'Suivant' : app.active ? 'Terminer' : 'Commencer'}</button>
      </div>
    </main>
  )
}

/** Starts at a chapter, and goes on from there: what comes before is for the end. */
function startAt(app: AppState, chapter: Chapter, chosen = true) {
  const choices = { start: chapter.skills[0]!, ...(chosen && { chapter: chapter.id }) }
  app.follow(COURSE.course.id, choices)
  app.begin(COURSE, app.next(COURSE, choices))
}

/** One touch starts the story. Other choices stay below, for those who have a need or some knowledge. */
export function StartPoint({ app }: { app: AppState }) {
  usePlace(intro.place)
  const { course } = COURSE
  const [first, ...others] = chaptersOf(COURSE)
  const { text, ...scene } = intro
  const { gain } = pitchOf(COURSE)
  return (
    <main>
      <Stage {...scene} />
      <div className="page">
        <Title>Par où commencer{'\u00a0'}?</Title>
        {gain && <p>Vous allez apprendre à {gain}.</p>}
        <p>{text}</p>
        <p className="muted">
          {plural(others.length + 1, 'épisode')} et {plural(course.skills.flatMap((s) => s.lessons).length, 'leçon')}. Ce que vous avez appris revient les jours suivants, jusqu’à ce que ce soit acquis.
        </p>
        <div className="stack">
          <button type="button" className="primary" onClick={() => startAt(app, first!, false)}>
            <span>Commencer au début</span>
            <small>Épisode 1</small>
          </button>
          <a className="secondary" href="#where">
            <span>J’ai déjà des bases</span>
            <small>Choisir son niveau</small>
          </a>
          <a className="secondary quiet" href="#backup"><Icon name="restore" />Reprendre une sauvegarde</a>
        </div>
        <h2>Ou choisissez un épisode</h2>
        <ul className="rows">
          {others.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => startAt(app, c)}>
                <Portrait look={episodeOf(COURSE, c).look} />
                <span><b>{c.title}</b><small>{c.level && `${stageName(c.level)}, `}{plural(chapterSteps(COURSE, [], c).length, 'leçon')}</small></span>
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

/** For someone who already knows some English. The learner says it, a few questions find it, or a long assessment checks it. */
export function WhereFrom({ app }: { app: AppState }) {
  usePlace(intro.place)
  const { course, assessments = [] } = COURSE
  const levels = stagesOf(COURSE).flatMap((stage) => (stage.level && stage.chapters.length ? [{ ...stage, level: stage.level }] : []))
  return (
    <main>
      <Stage small place={intro.place} look={intro.look} bubble={null} />
      <div className="page">
        <Back to="welcome" />
        <Title>Où en êtes-vous{'\u00a0'}?</Title>
        <p>Choisissez la phrase qui vous ressemble. La première leçon de ce niveau s’ouvre tout de suite.</p>
        <ul className="rows">
          {levels.map(({ level, chapters }) => (
            <li key={level}>
              <button type="button" onClick={() => startAt(app, chapters[0]!)}>
                <span><b>{heldOf(COURSE, level) ?? stageName(level)}</b><small>{stageName(level)}, à partir de l’épisode {episodeOf(COURSE, chapters[0]!).number}</small></span>
                <Icon name="next" />
              </button>
            </li>
          ))}
        </ul>
        {mostQuestions(COURSE) > 0 && (
          <a className="primary" href={`#test/${course.id}`}>
            <span>Je ne sais pas</span>
            <small>Test rapide</small>
          </a>
        )}
        <p className="muted">Rien n’est définitif{'\u00a0'}: vous pourrez changer d’épisode quand vous voulez.</p>
        {assessments.length > 0 && (
          <>
            <h2>Vérifier un niveau</h2>
            <p>Plus long, et plus sûr{'\u00a0'}: une évaluation vous dit si vous avez retenu l’essentiel d’un niveau. Elle n’est pas obligatoire.</p>
            <ul className="rows">
              {assessments.map((bank) => (
                <li key={bank.level}>
                  <a href={`#level/${course.id}/${bank.level}`}>
                    <span><b>{assessmentName(bank.level)}</b><small>{bank.parts.reduce((n, p) => n + p.ask, 0)} questions, environ vingt minutes</small></span>
                    <Icon name="next" />
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  )
}
