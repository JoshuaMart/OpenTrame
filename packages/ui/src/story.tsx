import type { CSSProperties, ReactNode } from 'react'

import { SETS, type Place } from './places.tsx'
export { PLACES, tintOf, type Place } from './places.tsx'
import { Person, type Look, type Mood } from './people.tsx'
export type { Look, Mood } from './people.tsx'

/* Places, drawn for OpenTrame from simple shapes. No image file: they work offline and follow the screen. */

export const Portrait = ({ look, mood = 'smile' }: { look: Look; mood?: Mood }) => (
  <svg className="portrait" viewBox="-60 -72 120 120" aria-hidden="true">
    <circle cy="-12" r="60" className="halo" />
    <g transform="translate(0 -4) scale(.62)"><Person look={look} mood={mood} /></g>
  </svg>
)

export interface Bubble {
  /** Who speaks. Shown above the text. */
  name?: string | undefined
  text: string
  lang?: string | undefined
  /** Next to the text. */
  action?: ReactNode
}

/** A place, a character, and what they say. The drawing is decorative: the words are real text. */
export function Stage({ place, look, mood = 'smile', bubble, small = false, fit = false }: { place: Place; /** Null: nobody, as for an announcement. */ look: Look | null; mood?: Mood; bubble?: Bubble | null; small?: boolean; /** Takes only the height that the rest of the screen leaves: what has to be answered stays in sight. */ fit?: boolean }) {
  const { wall, back, front } = SETS[place]
  return (
    <div className={`stage${small ? ' small-stage' : ''}${fit ? ' fit-stage' : ''}`} style={{ '--wall': wall } as CSSProperties}>
      <svg className="art" viewBox="0 0 384 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        {back}
        <rect x="-600" y="-600" width="1600" height="1200" className="haze" />
        <radialGradient id="light"><stop stopColor="#fff" stopOpacity=".22" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <ellipse cx="70" cy="10" rx="330" ry="260" fill="url(#light)" />
        {/* A bun needs room above the head. */}
        {look && <g transform={`translate(212 ${look.hair === 'bun' ? 174 : 160})`}><Person look={look} mood={mood} /></g>}
        {front}
      </svg>
      <div aria-live="polite">
        {bubble && (
          <p className="bubble" key={bubble.text}>
            {bubble.name && <small>{bubble.name}</small>}
            <span lang={bubble.lang}>{bubble.text}</span>
            {bubble.action}
          </p>
        )}
      </div>
    </div>
  )
}

/** The same name always gives the same face, for a course that has no story yet. */
export function lookOf(name: string): Look {
  let n = 0
  for (const c of name) n = (n * 31 + c.charCodeAt(0)) >>> 0
  const pick = <T,>(list: readonly T[], shift: number) => list[(n >>> shift) % list.length]!
  return {
    skin: pick([0, 1, 2, 3, 4] as const, 0),
    hair: pick(['short', 'bob', 'bun', 'curly'] as const, 3),
    colour: pick(['black', 'brown', 'red', 'blond', 'plum'] as const, 6),
    shirt: pick(['#5fd6a0', '#ff8066', '#8ecbff', '#ffc93c', '#b9a2ff'], 9),
    glasses: (n >>> 12) % 3 === 0,
  }
}

/** How a lesson is staged. Everything has a default: a course works without a story. */
export interface Staging {
  place: Place
  /** Character that reacts when nobody speaks. */
  lead: Look
  lookOf: (speaker: string) => Look
  /** What the other person answers to a wrong reply. */
  react: (reply: string) => string
}
export const PLAIN: Staging = { place: 'street', lead: lookOf('OpenTrame'), lookOf, react: () => '…' }
