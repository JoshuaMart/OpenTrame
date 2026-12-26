import { Stage, type Look, type Mood, type Place } from '@opentrame/ui'
import { useState, type ReactNode } from 'react'
import { go } from './app.ts'
import { Title } from './screens.tsx'
import { STORIES } from './stories.ts'

const face = (course: string, name: string): Look => STORIES[course]!.cast[name]!

const TOM = { place: 'stairs' as const, look: face('english-fr', 'Tom') }
/** One line to try. What Tom answers and what is explained come from the lesson « Parler de sa famille ». */
const REPLIES = [
  { text: 'Yes, I’m a dog.', right: false, answer: 'You’re… a dog?', why: 'I’m a dog veut dire « je suis un chien ». Pour dire que l’on a un animal, c’est I have.' },
  { text: 'Yes, I have a dog.', right: true, answer: 'My children will love him!', why: 'I have a dog : « j’ai un chien ». Tom a tout compris.' },
]

function Screen({ place, look, mood, bubble, at, next, children }: {
  place: Place
  look: Look
  mood: Mood
  bubble: { name: string; text: string; lang?: string }
  at: number
  /** Null: there is something to try first. */
  next: (() => void) | null
  children: ReactNode
}) {
  return (
    <main>
      <Stage place={place} look={look} mood={mood} bubble={bubble} />
      <div className="page">
        <p className="ep">{at} sur 3</p>
        {children}
        {next && <button type="button" className="primary" onClick={next}>{at === 3 ? 'Choisir mon cours' : 'Suivant'}</button>}
        {at < 3 && <a className="link" href="#welcome">Passer</a>}
      </div>
    </main>
  )
}

/** Shown while nothing has been started. Three screens, one of them to try, then the choice of a course. */
export function Onboarding() {
  const [at, setAt] = useState(1)
  const [chosen, setChosen] = useState<(typeof REPLIES)[number] | null>(null)

  if (at === 1)
    return (
      <Screen key={1} at={1} place="party" look={face('english-fr', 'Emma')} mood="grin" bubble={{ name: 'Emma', text: 'Hi! You’re new here, right?', lang: 'en' }} next={() => setAt(2)}>
        <Title>Apprenez en vivant une histoire</Title>
        <p>Des personnages vous parlent. À vous de leur répondre pour découvrir la suite.</p>
      </Screen>
    )
  if (at === 2)
    return (
      <Screen
        key={2}
        at={2}
        {...TOM}
        mood={chosen ? (chosen.right ? 'grin' : 'huh') : 'talk'}
        bubble={{ name: 'Tom', text: chosen?.answer ?? 'Do you have any pets?', lang: 'en' }}
        next={chosen ? () => setAt(3) : null}
      >
        <Title key={chosen?.text ?? ''}>{chosen ? (chosen.right ? 'Bien répondu' : 'On se trompe, on comprend') : 'Essayez tout de suite'}</Title>
        {chosen ? (
          <>
            <p>{chosen.why}</p>
            {!chosen.right && <button type="button" className="secondary" onClick={() => setChosen(null)}>Le dire autrement</button>}
          </>
        ) : (
          <>
            <p>Votre voisin vous demande si vous avez un animal. Dites que vous avez un chien.</p>
            <div className="choices long" lang="en">
              {REPLIES.map((r) => <button key={r.text} type="button" className="secondary" onClick={() => setChosen(r)}>{r.text}</button>)}
            </div>
          </>
        )}
      </Screen>
    )
  return (
    <Screen key={3} at={3} place="club" look={face('chess-fr', 'Marcel')} mood="smile" bubble={{ name: 'Marcel', text: 'Revenez quand vous voulez. Je garde votre place.' }} next={() => go('welcome')}>
      <Title>À votre rythme</Title>
      <p>Quelques minutes suffisent. Rien n’est perdu si vous revenez dans un mois.</p>
      <p>Pas de compte, pas de publicité. Vos réponses restent sur ce téléphone.</p>
    </Screen>
  )
}
