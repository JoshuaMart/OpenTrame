import { ChessPosition, Icon, Stage, STATE_NAMES, StateMark, type Place } from '@opentrame/ui'
import { useRef, type ReactNode } from 'react'
import { courses, go, type AppState } from './app.ts'
import { CourseCards, Title, usePlace } from './screens.tsx'
import { byStory, introOf, mistakeOf, pitchOf, tourOf } from './staging.ts'

const list = courses.toSorted(byStory)
/** The tour is for someone new. A course for those who already know the subject is only in the list that follows. */
const shown = list.some(tourOf) ? list.filter(tourOf) : list

interface Slide {
  title: string
  text: string
  /** Its colour goes with the picture. */
  place: Place | null
  picture: ReactNode
}

/** What a course looks like: one real exchange, or one real move. */
function example(content: (typeof list)[number]): Slide[] {
  const tour = tourOf(content)
  if (!tour) return []
  const { title, text, step, staging } = tour
  if (step.type === 'chess-line') return [{ title, text, place: staging.place, picture: <div className="on-table" inert><ChessPosition fen={step.fen} arrows={[step.moves[0]!.play]} /></div> }]
  if (step.type !== 'dialogue') return []
  const [said, reply] = step.lines
  if (said?.kind !== 'said' || reply?.kind !== 'reply') return []
  const lang = content.course.targetLanguage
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

const found = list.flatMap((c) => mistakeOf(c) ?? [])[0]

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
  const intro = introOf(list[0]!)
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
            <li key={state}><StateMark state={state} /><b>{list[0]!.course.skills[i]!.title}</b><small>{STATE_NAMES[state]}{state === 'fragile' && ' demain'}</small></li>
          ))}
        </ul>
      </>
    ),
  }
}

const SLIDES: Slide[] = [
  {
    title: `Apprenez ${new Intl.ListFormat('fr').format(shown.map((c) => pitchOf(c).subject))}`,
    text: 'OpenTrame est une application gratuite, avec des leçons courtes à faire quand vous voulez. Il n’y a ni compte à créer, ni publicité.',
    place: null,
    picture: (
      <div className="duo">
        {shown.slice(0, 2).map((c) => {
          const { place, look } = introOf(c)
          return <div key={c.course.id}><Stage place={place} look={look} mood="grin" /><b>{c.course.title}</b></div>
        })}
      </div>
    ),
  },
  ...shown.flatMap(example),
  ...mistake(),
  known(),
]

/** What the app is, before any choice. Can be skipped, and seen again from the settings. */
export function Tour({ at, app }: { at: number; app: AppState }) {
  const slide = SLIDES[at - 1] ?? SLIDES[0]!
  usePlace(slide.place)
  const now = SLIDES.indexOf(slide) + 1
  const last = now === SLIDES.length
  const end = app.followed.length ? 'settings' : 'welcome'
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
        <button type="button" className="primary" onClick={next}>{!last ? 'Suivant' : app.followed.length ? 'Terminer' : 'Choisir un cours'}</button>
      </div>
    </main>
  )
}

/** The only choice the app needs. */
export function Welcome({ app }: { app: AppState }) {
  usePlace(null)
  return (
    <main className="page">
      <Title>Par quoi commencer{'\u00a0'}?</Title>
      {app.attempts.length > 0 && <p>Votre progression est toujours là. Reprenez un cours quand vous voulez.</p>}
      <CourseCards list={list} />
      <a className="secondary quiet" href="#backup"><Icon name="restore" />Reprendre une sauvegarde</a>
    </main>
  )
}
