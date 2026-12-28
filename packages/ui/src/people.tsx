import type { ReactNode } from 'react'
import type { Timbre } from './Speech.tsx'

/* Characters. Light comes from the upper left: every form has a base, a shadow on its right, and one line at most. */

interface Tone { base: string; shade: string; line: string; lip: string }
const SKINS: readonly Tone[] = [
  { base: '#f6cdb0', shade: '#e8ad89', line: '#a85f42', lip: '#c9644f' },
  { base: '#e8b48d', shade: '#d3946a', line: '#8f5233', lip: '#b95742' },
  { base: '#c98f63', shade: '#ab7048', line: '#6d3c22', lip: '#98402f' },
  { base: '#935d3e', shade: '#76452c', line: '#41200f', lip: '#c4695a' },
  { base: '#6b4430', shade: '#523121', line: '#2a130a', lip: '#b8604f' },
]
const HAIR = {
  black: ['#2a2130', '#17111d'], brown: ['#6b4129', '#4c2b1a'], red: ['#c0562f', '#97391d'],
  blond: ['#dfa748', '#bb7f2a'], grey: ['#e6e4ec', '#bdb9cc'], plum: ['#7c3a63', '#572444'],
} as const

export interface Look {
  skin: 0 | 1 | 2 | 3 | 4
  hair: 'short' | 'long' | 'bob' | 'bun' | 'curly' | 'bald' | 'cap'
  colour: keyof typeof HAIR
  shirt: string
  glasses?: boolean
  beard?: boolean
  /** Never guessed from the face: without it, the usual voice. */
  voice?: Timbre
}
export type Mood = 'smile' | 'grin' | 'talk' | 'huh'

const line = (stroke: string, width = 3) => ({ fill: 'none', stroke, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const

/** Behind the head, then in front of it. */
function hairOf({ hair, colour }: Look): [ReactNode, ReactNode] {
  const [base, shade] = HAIR[colour]
  const strand = line(shade, 2.4)
  switch (hair) {
    case 'short':
      return [null, <>
        <path d="M-40 0C-48-30-44-58-22-66C-4-78 30-74 40-50C46-34 43-14 40 0C38-14 36-24 30-31C12-25-10-29-20-39C-28-31-35-20-37-6Z" fill={base} />
        <path d="M22-69C40-62 46-34 40 0C38-14 36-24 30-31C32-46 30-60 22-69Z" fill={shade} />
        <path d="M-14-60C-2-50 12-46 26-47" {...strand} />
      </>]
    case 'long':
      return [<>
        <path d="M-44-12C-50-54-28-76 2-76S52-52 46-10C46 22 60 44 62 82C48 98 30 94 22 78H-22C-30 94-50 96-62 84C-56 46-44 24-44-12Z" fill={shade} />
        <path d="M-44-12C-50-54-28-76 2-76C-20-60-34-20-32 20C-30 50-34 78-48 91C-54 91-59 88-62 84C-56 46-44 24-44-12Z" fill={base} />
      </>, <>
        <path d="M10-66C-2-42-24-28-40 6C-50-36-34-76 4-76C38-76 50-38 40 6C38-20 28-46 10-66Z" fill={base} />
        <path d="M4-76C38-76 50-38 40 6C38-20 28-46 10-66C10-70 8-74 4-76Z" fill={shade} />
      </>]
    case 'bob':
      return [<path d="M-48 24C-60-34-44-78 2-78S60-34 50 24C46 42 30 42 24 30H-24C-30 42-44 42-48 24Z" fill={shade} />, <>
        <path d="M-40 26C-52 30-54-4-49-28C-44-62-24-78 2-78S50-60 50-26C52 0 50 28 40 26C42 4 40-14 31-30C8-20-18-22-31-29C-39-14-41 6-40 26Z" fill={base} />
        <path d="M22-74C42-64 50-46 50-26C52 0 50 28 40 26C42 4 40-14 31-30C33-46 30-62 22-74Z" fill={shade} />
        <path d="M-32-30C-28-46-18-58-6-64M-14-25C-10-40-4-50 4-57" {...strand} />
      </>]
    case 'bun':
      return [<>
        <circle cx="4" cy="-78" r="18" fill={base} />
        <path d="M8-96A18 18 0 0 1 12-62C16-74 16-86 8-96Z" fill={shade} />
      </>, <>
        <path d="M-40 2C-46-40-28-66 2-66S48-38 40 2C36-24 22-41 2-43C-18-41-34-24-40 2Z" fill={base} />
        <path d="M2-66C32-66 48-38 40 2C36-24 26-38 12-42C16-50 12-60 2-66Z" fill={shade} />
        <path d="M-28-32C-22-46-12-54-2-58" {...strand} />
      </>]
    case 'curly': {
      const back = [[-44, 0], [-50, -22], [-44, -46], [-26, -64], [-2, -72], [24, -66], [44, -48], [50, -24], [45, 0]] as const
      return [<>
        <g fill={shade}>{back.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="19" />)}</g>
        <g fill={shade}>{back.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="18" />)}</g>
        <g fill={base}>{back.slice(0, 6).map(([x, y], i) => <circle key={i} cx={x - 2} cy={y - 2} r="14" />)}</g>
      </>, <g fill={base}>{[[-31, -35], [-13, -44], [8, -45], [28, -36]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="13.5" />)}</g>]
    }
    case 'bald':
      return [null, <>
        <path d="M-39 6C-54-2-52-30-38-36C-41-22-39-8-37 4Z" fill={base} />
        <path d="M39 6C54-2 52-30 38-36C41-22 39-8 37 4Z" fill={shade} />
      </>]
    case 'cap':
      return [null, <>
        <path d="M-40 4C-44-6-43-16-40-22H40C43-16 44-6 40 4C38-6 36-12 32-17H-32C-36-12-38-6-40 4Z" fill={shade} />
        <path d="M-47-22C-56-52-26-72 6-70C38-68 54-46 46-24C16-34-18-34-47-22Z" fill="#7a8b6f" />
        <path d="M22-67C46-60 53-42 46-24C38-27 30-29 22-30C30-42 30-56 22-67Z" fill="#5f7057" />
        <path d="M-50-18C-26-36 24-36 54-16C52-8 42-9 32-13C4-22-24-21-44-13C-50-11-54-14-50-18Z" fill="#5f7057" />
      </>]
  }
}

const BROWS: Record<Mood, [string, string]> = {
  smile: ['M-24-17q8-5 16-2', 'M8-19q8-3 16 2'],
  talk: ['M-24-19q8-5 16-2', 'M8-21q8-3 16 2'],
  grin: ['M-25-20q9-6 17-2', 'M8-22q8-4 17 2'],
  huh: ['M-24-13q8-3 17 2', 'M7-23q9-6 18 2'],
}

function Mouth({ mood, tone, beard }: { mood: Mood; tone: Tone; beard: boolean }) {
  const lip = beard ? tone.lip : tone.line
  switch (mood) {
    case 'smile':
      return <path d="M-11 22q11 10 23-1" {...line(lip, 3.2)} />
    case 'grin':
      return <><path d="M-15 17q15 5 30-1q0 20-15 20t-15-19z" fill="#6a1f2b" /><path d="M-15 17q15 5 30-1q0 3-1 6q-14 5-28 1q-1-3-1-6z" fill="#fff" /></>
    case 'talk':
      return <><path d="M-10 21q10-6 20 0q-1 13-10 13t-10-13z" fill="#6a1f2b" /><path d="M-6 30q6-5 12 0q-3 4-6 4t-6-4z" fill={tone.lip} /></>
    case 'huh':
      return <path d="M-9 27q6-7 17-3" {...line(lip, 3.2)} />
  }
}

export function Head({ look, mood }: { look: Look; mood: Mood }) {
  const tone = SKINS[look.skin]!
  const [hair, hairShade] = HAIR[look.colour]
  const [back, front] = hairOf(look)
  const ink = '#241a2e'
  const brow = look.colour === 'grey' ? '#a9a4ba' : look.skin > 2 ? '#1d1016' : hairShade
  return (
    <>
      {back}
      <ellipse cx="-38" cy="0" rx="8" ry="11" fill={tone.base} />
      <ellipse cx="39" cy="0" rx="8" ry="11" fill={tone.shade} />
      <path d="M-38-16C-38-46-20-60 0-60S38-46 38-16C38 18 22 46 0 46S-38 18-38-16Z" fill={tone.base} />
      <path d="M12-58C30-54 38-40 38-16C38 18 22 46 0 46C16 36 25 14 24-12C23-32 20-46 12-58Z" fill={tone.shade} />
      <ellipse cx="-22" cy="13" rx="8" ry="5" fill={tone.lip} opacity=".22" />
      {look.beard && (
        <>
          <path d="M-39-6C-40 30-24 56 0 56S40 30 39-6C35 8 30 14 20 13C10 7-10 7-20 13C-30 14-35 8-39-6Z" fill={hair} />
          <path d="M39-6C40 30 24 56 0 56C16 46 26 30 27 13C33 11 36 4 39-6Z" fill={hairShade} />
        </>
      )}
      {front}
      {mood === 'grin'
        ? <path d="M-21-2q6-7 12 0M10-2q6-7 12 0" {...line(ink, 3.4)} />
        : <g fill={ink}><ellipse cx="-15" cy="-4" rx="3.6" ry="4.8" /><ellipse cx="16" cy="-4" rx="3.6" ry="4.8" /></g>}
      <path d={BROWS[mood][0]} {...line(brow, 3.4)} />
      <path d={BROWS[mood][1]} {...line(brow, 3.4)} />
      <path d="M2-2q6 10-3 12" {...line(tone.line, 2.4)} opacity=".75" />
      {look.hair === 'bald' && <path d="M-19 20C-14 10-4 10 1 14C6 10 16 10 21 20C12 21 6 20 1 18C-4 20-10 21-19 20Z" fill={hair} />}
      {look.hair === 'bald' ? (mood === 'grin' || mood === 'talk' ? <path d="M-9 22q10 3 20 0q-2 12-10 12t-10-12z" fill="#6a1f2b" /> : <path d={mood === 'huh' ? 'M-6 29q6-4 13-1' : 'M-7 25q8 6 16 0'} {...line(tone.line, 3)} />) : <Mouth mood={mood} tone={tone} beard={!!look.beard} />}
      {look.glasses && (
        <g>
          <g fill="#fff" opacity=".16"><circle cx="-15" cy="-3" r="12" /><circle cx="17" cy="-3" r="12" /></g>
          <path d="M-27-3a12 12 0 1 0 24 0a12 12 0 1 0-24 0M5-3a12 12 0 1 0 24 0a12 12 0 1 0-24 0M-3-4q4-3 8 0M-27-5l-10-2M29-5l9-2" {...line(look.skin > 2 ? '#efc26a' : '#3a2c4a', 2.8)} />
        </g>
      )}
    </>
  )
}

const BODY = 'M-88 240C-90 150-86 104-52 90C-32 82-20 78-17 64H17C20 78 32 82 52 90C86 104 90 150 88 240Z'
const dark = (c: string, n = 24) => `color-mix(in srgb, ${c}, #1b1030 ${n}%)`

/** Clothes follow the colour given by the story: white is a uniform. */
function Clothes({ shirt }: { shirt: string }) {
  const seams = <path d="M-60 240C-62 190-60 160-56 142M60 240C62 190 60 160 56 142" {...line(dark(shirt, 30), 2.6)} />
  const right = <path d="M30 81C34 84 42 86 52 90C86 104 90 150 88 240H40C52 180 50 120 30 81Z" fill={dark(shirt, 16)} />
  switch (shirt.toLowerCase()) {
    case '#f4f1fb':
      return (
        <>
          <path d={BODY} fill="#f4f1fa" />
          <path d="M30 81C34 84 42 86 52 90C86 104 90 150 88 240H52Z" fill="#cfc9df" />
          <path d="M-34 83L-4 150V240H-60C-62 180-60 120-34 83ZM34 83L4 150V240H60C62 180 60 120 34 83Z" fill="#2c3158" />
          <path d="M34 83L4 150V240H60C62 180 60 120 34 83Z" fill="#20244a" />
          <path d="M-20 72L0 92L20 72L30 90L10 108L0 94L-10 108L-30 90Z" fill="#fff" />
          <path d="M-13 97l13 7l13-7v18l-13-7l-13 7z" fill="#c9503f" />
        </>
      )
    case '#ffc93c':
      return (
        <>
          <path d={BODY} fill={shirt} />{right}{seams}
          <path d="M0 98V240" {...line(dark(shirt, 30), 2.6)} />
          <g fill={dark(shirt, 45)}><circle cx="7" cy="128" r="3" /><circle cx="7" cy="162" r="3" /></g>
          <path d="M-20 70L0 96L-14 114L-36 86ZM20 70L0 96L14 114L36 86Z" fill={dark(shirt, 8)} />
        </>
      )
    case '#5fd6a0':
      return (
        <>
          <path d={BODY} fill="#f4f1fa" />
          <path d="M-26 80C-24 120-20 180-22 240H-88C-90 150-86 104-52 90C-42 86-32 83-26 80Z" fill={shirt} />
          <path d="M26 80C24 120 20 180 22 240H88C90 150 86 104 52 90C42 86 32 83 26 80Z" fill={dark(shirt, 16)} />
          <path d="M-60 240C-62 190-60 160-56 142M60 240C62 190 60 160 56 142" {...line(dark(shirt, 34), 2.6)} />
        </>
      )
    case '#b9a2ff':
      return (
        <>
          <path d={BODY} fill={shirt} />{right}{seams}
          <path d="M-20 56C-8 62 8 62 20 56L23 82C8 90-8 90-23 82Z" fill={dark(shirt, 10)} />
          <path d="M-10 64v16M0 66v16M10 64v16" {...line(dark(shirt, 30), 2)} />
        </>
      )
    default:
      return (
        <>
          <path d={BODY} fill={shirt} />{right}{seams}
          <path d="M-25 81C-14 100 14 100 25 81" {...line(dark(shirt, 26), 6)} />
        </>
      )
  }
}

export const Person = ({ look, mood }: { look: Look; mood: Mood }) => {
  const tone = SKINS[look.skin]!
  const roll = look.shirt.toLowerCase() === '#b9a2ff'
  const neck = (
    <g>
      <path d="M-17 30H17V74C10 92-10 92-17 74Z" fill={tone.base} />
      <path d="M-17 40C-6 54 10 52 17 40V74C12 84 4 88 0 88C6 76-4 62-17 56Z" fill={tone.shade} />
    </g>
  )
  return (
    <g>
      {roll && neck}
      <Clothes shirt={look.shirt} />
      {!roll && neck}
      <g transform={mood === 'huh' ? 'rotate(5)' : mood === 'talk' ? 'rotate(-2)' : undefined}><Head look={look} mood={mood} /></g>
    </g>
  )
}
