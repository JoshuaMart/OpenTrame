import type { CSSProperties, ReactNode } from 'react'

/* Characters and places, drawn for OpenTrame from simple shapes. No image file: they work offline and follow the screen. */

const SKINS = ['#f6c7a4', '#eab48f', '#c98a5e', '#8d5636', '#5f3824'] as const
const HAIR = { black: '#20160f', brown: '#5b3420', red: '#b5432d', blond: '#e0a83e', grey: '#e4e4ec', plum: '#6b2d5c' } as const

export interface Look {
  skin: 0 | 1 | 2 | 3 | 4
  hair: 'short' | 'long' | 'bob' | 'bun' | 'curly' | 'bald' | 'cap'
  colour: keyof typeof HAIR
  shirt: string
  glasses?: boolean
  beard?: boolean
}
export type Mood = 'smile' | 'grin' | 'talk' | 'huh'

const INK = '#1b1030'
const FACES: Record<Mood, ReactNode> = {
  smile: <path d="M-13 12q13 13 26 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />,
  grin: <path d="M-15 9h30a15 15 0 0 1-30 0z" fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />,
  talk: <ellipse cy="15" rx="8" ry="6" fill="#7a2530" />,
  huh: (
    <g fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round">
      <path d="M-9 17q9-6 18 1" />
      <path d="M8-17l15-5" />
    </g>
  ),
}

const FRINGE = 'M-43-2q0-52 43-52t43 52q-14-26-36-30q-20 24-50 30z'
/** Behind the head, then in front of it. */
function hairOf({ hair, colour }: Look): [ReactNode, ReactNode] {
  const fill = HAIR[colour]
  switch (hair) {
    case 'short':
      return [null, <path d="M-43-8q-6-52 43-52t44 50q-8-22-22-26q-30 10-52 2q-10 8-13 26z" fill={fill} />]
    case 'long':
      return [<path d="M-54 74q-16-140 54-140t54 140q-20 10-30 0v-60h-48v60q-14 10-30 0z" fill={fill} />, <path d={FRINGE} fill={fill} />]
    case 'bob':
      return [<path d="M-51 40q-12-106 51-106t51 106q-14 8-26 0v-30h-50v30q-12 8-26 0z" fill={fill} />, <path d={FRINGE} fill={fill} />]
    case 'bun':
      return [<circle cy="-62" r="19" fill={fill} />, <path d="M-43-6q0-49 43-49t43 49q-18-26-43-26t-43 26z" fill={fill} />]
    case 'curly':
      return [
        <g fill={fill}>{[[-40, -14], [-34, -38], [-12, -54], [14, -54], [35, -38], [41, -13]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="19" />)}</g>,
        <g fill={fill}>{[[-24, -38], [0, -44], [24, -38]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="13" />)}</g>,
      ]
    case 'bald':
      return [null, <path d="M-44 2q-10-20 2-32q-2 24 6 32zM44 2q10-20-2-32q2 24-6 32z" fill={fill} />]
    case 'cap':
      return [null, <><path d="M-43-10v-6h86v6q-6-8-12-8h-62q-6 0-12 8z" fill={fill} /><path d="M-44-20q2-38 44-38t44 38z" fill="#ffc93c" /><path d="M-46-20h104q4 0 4 5t-4 5h-60z" fill="#d99a14" /></>]
  }
}

function Head({ look, mood }: { look: Look; mood: Mood }) {
  const skin = SKINS[look.skin]
  const [back, front] = hairOf(look)
  return (
    <>
      {back}
      <ellipse rx="42" ry="48" fill={skin} />
      {look.beard && <path d="M-41 2q2 50 41 50t41-50q-8 14-20 12q-21-10-42 0q-12 2-20-12z" fill={HAIR[look.colour]} />}
      {front}
      <circle cx="-15" cy="-3" r="4.5" fill={INK} />
      <circle cx="16" cy="-3" r="4.5" fill={INK} />
      {look.beard && mood !== 'grin' ? <ellipse cy="17" rx="17" ry="9" fill={skin} /> : null}
      {FACES[mood]}
      {look.glasses && (
        <g fill="none" stroke="#ffc93c" strokeWidth="3.5">
          <circle cx="-15" cy="-3" r="12" />
          <circle cx="16" cy="-3" r="12" />
          <path d="M-3-4h7" />
        </g>
      )}
    </>
  )
}

const Person = ({ look, mood }: { look: Look; mood: Mood }) => (
  <g>
    <path d="M-78 220V120q0-48 48-52h60q48 4 48 52v100z" fill={look.shirt} />
    <path d="M-17 34h34v40q-17 17-34 0z" fill={SKINS[look.skin]} />
    <Head look={look} mood={mood} />
  </g>
)

export const Portrait = ({ look, mood = 'smile' }: { look: Look; mood?: Mood }) => (
  <svg className="portrait" viewBox="-60 -72 120 120" aria-hidden="true">
    <circle cy="-12" r="60" fill="#39449a" />
    <g transform="scale(.86)"><Head look={look} mood={mood} /></g>
  </svg>
)

const PLACES = ['party', 'stairs', 'classroom', 'street', 'bus', 'station', 'train', 'hotel', 'airport', 'cafe', 'restaurant', 'shop', 'market', 'office', 'phone', 'club'] as const
export type Place = (typeof PLACES)[number]

const Sky = () => (
  <>
    <circle cx="300" cy="52" r="24" fill="#fff4d6" />
    <path d="M0 330V170h44v-34h38v54h30v-84l15-28l15 28v84h34v-38h48v26h34v-58h42v80h84v130z" fill="#f08a5d" />
    <path d="M0 330V228h70v-20h44v24h78v-32h54v28h70v-16h68v118z" fill="#c4574a" />
  </>
)
const Window = ({ x = 26, y = 8, w = 332, h = 226, frame, children }: { x?: number; y?: number; w?: number; h?: number; frame: string; children?: ReactNode }) => (
  <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
    <rect width={w} height={h} fill="#ffd98a" />
    <g transform={`scale(${w / 384})`}>{children ?? <Sky />}</g>
    <path d={`M${w / 2} 0v${h}M0 ${h * 0.45}h${w}M0 0h${w}v${h}H0z`} fill="none" stroke={frame} strokeWidth="9" />
  </svg>
)
const Lamps = ({ colour }: { colour: string }) => (
  <g>
    <path d="M62-80V46M322-80V46" stroke={colour} strokeWidth="5" />
    <path d="M36 72q26-52 52 0zM296 72q26-52 52 0z" fill="#ffc93c" />
  </g>
)
const Sign = ({ children }: { children: string }) => (
  <g>
    <rect x="102" y="6" width="180" height="40" rx="8" fill="#fff" />
    <text x="192" y="34" textAnchor="middle" className="sign">{children}</text>
  </g>
)
const Table = ({ top = '#a85f49', side = '#8a4b3a' }) => <path d="M-600 276H984V420H-600z" fill={side} stroke={top} strokeWidth="9" />
const Mug = () => (
  <g transform="translate(58 230)">
    <path d="M0 0h44v32q0 10-10 10H10Q0 42 0 32z" fill="#fff" />
    <path d="M44 7h8q8 0 8 9t-8 9h-8" fill="none" stroke="#fff" strokeWidth="6" />
  </g>
)
const Row = ({ y, items }: { y: number; items: string[] }) => (
  <g>{items.map((fill, i) => <rect key={i} x={18 + i * 40} y={y - 26 - (i % 3) * 6} width="24" height={26 + (i % 3) * 6} rx="4" fill={fill} />)}</g>
)
const MIX = ['#5fd6a0', '#ffc93c', '#8ecbff', '#ff8066', '#fff', '#ffc93c', '#5fd6a0', '#8ecbff', '#ff8066']

/** Colour of the wall, what is behind the character, and what is in front. */
const SETS: Record<Place, { wall: string; back: ReactNode; front: ReactNode }> = {
  party: {
    wall: '#7d2f3f',
    back: <><path d="M-10 6q202 70 404 0" fill="none" stroke="#5c2030" strokeWidth="4" />{MIX.slice(0, 8).map((c, i) => <path key={i} d={`M${22 + i * 46} ${22 + Math.sin(((i + 0.5) / 8) * Math.PI) * 22}h26l-13 26z`} fill={c} />)}<path d="M-600 176H984" stroke="#5c2030" strokeWidth="8" /><Row y={172} items={MIX} /></>,
    front: <Table side="#3f1522" />,
  },
  stairs: {
    wall: '#2f6f73',
    back: <><path d="M-20 330V250h70v-44h70v-44h70v-44h70V74h70V30h90v300z" fill="#235558" /><rect x="246" y="96" width="112" height="190" rx="6" fill="#ff8066" /><circle cx="262" cy="196" r="6" fill="#ffc93c" /><text x="302" y="136" textAnchor="middle" className="sign">6</text></>,
    front: null,
  },
  classroom: {
    wall: '#c8764a',
    back: <><rect x="28" y="10" width="328" height="170" rx="8" fill="#1f5b4c" stroke="#8a4b3a" strokeWidth="9" /><g stroke="#dff5ea" strokeWidth="4" strokeLinecap="round"><path d="M56 48h90M56 74h64M250 48h76M268 74h58" /></g></>,
    front: <Table />,
  },
  street: {
    wall: '#ffd98a',
    back: <><Sky /><path d="M52 330V96" stroke="#1b2350" strokeWidth="8" /><circle cx="52" cy="86" r="17" fill="#ffc93c" stroke="#1b2350" strokeWidth="5" /></>,
    front: null,
  },
  bus: {
    wall: '#b8323a',
    back: <><Window x={20} y={20} w={344} h={180} frame="#8a1f28" /><text x="192" y="10" textAnchor="middle" className="sign light">26</text></>,
    front: <><path d="M-600 262H984V420H-600z" fill="#8a1f28" /><circle cx="92" cy="268" r="50" fill="none" stroke="#1b1030" strokeWidth="12" /></>,
  },
  station: {
    wall: '#3a5ba8',
    back: <><Sign>TICKETS</Sign><rect x="34" y="66" width="316" height="190" rx="10" fill="#dfe8ff" /><path d="M58 92h70M58 112h50M58 132h62" stroke="#3a5ba8" strokeWidth="6" strokeLinecap="round" /></>,
    front: <Table top="#8ecbff" side="#27407d" />,
  },
  train: {
    wall: '#4a3f8f',
    back: <Window x={24} y={14} w={336} h={176} frame="#33296e"><path d="M0 210q90-90 190-20t200-30v170H0z" fill="#5fd6a0" /><path d="M0 250q120-60 230-6t160-18v110H0z" fill="#2f9c77" /><circle cx="300" cy="52" r="24" fill="#fff4d6" /></Window>,
    front: <g fill="#ff8066"><path d="M-30 330V190q0-30 28-30h20q26 0 26 30v140zM340 330V190q0-30 26-30h20q28 0 28 30v140z" /></g>,
  },
  hotel: {
    wall: '#8c4a7a',
    back: <><Sign>HOTEL</Sign><g fill="#ffc93c">{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${40 + i * 58} 86a9 9 0 1 1 8 13v26h-6v-26a9 9 0 0 1-2-13z`} />)}</g><Lamps colour="#6b3560" /></>,
    front: <Table top="#ffc93c" side="#5e2f51" />,
  },
  airport: {
    wall: '#2e86ab',
    back: <><Sign>CHECK-IN</Sign><Window x={24} y={62} w={336} h={150} frame="#1d6381"><path d="M40 190l240-22 40-46h22l-14 50 26 14q-10 16-40 16l-270 6q-16-6-4-18z" fill="#fff" /><path d="M130 176l-64 60h28l96-64z" fill="#ff8066" /></Window></>,
    front: <Table top="#8ecbff" side="#1d6381" />,
  },
  cafe: {
    wall: '#2f7d5b',
    back: <><path d="M-600 86H984M-600 170H984" stroke="#1f5b41" strokeWidth="8" /><Row y={82} items={MIX} /><Row y={166} items={[...MIX].reverse()} /></>,
    front: <><Table /><Mug /></>,
  },
  restaurant: {
    wall: '#5a2a55',
    back: <><Window x={96} y={34} w={192} h={140} frame="#3f1c3c"><rect width="384" height="330" fill="#1b2350" /><circle cx="280" cy="70" r="26" fill="#fff4d6" /><path d="M0 330V200h60v-40h60v60h70v-90h50v70h70v-30h74v160z" fill="#39449a" /></Window><Lamps colour="#3f1c3c" /></>,
    front: <><Table top="#fff" side="#e6dff0" /><circle cx="86" cy="280" r="26" fill="#fff" stroke="#c9bfdc" strokeWidth="5" /></>,
  },
  shop: {
    wall: '#d1573f',
    back: <><path d="M-600 34H984" stroke="#1b2350" strokeWidth="7" /><g>{['#8ecbff', '#ffc93c', '#5fd6a0', '#fff', '#8ecbff', '#ffc93c'].map((c, i) => <path key={i} d={`M${18 + i * 60} 62l16-14q10 8 20 0l16 14-9 14-7-5v70h-20v-70l-7 5z`} fill={c} />)}</g></>,
    front: <Table top="#ffd98a" side="#8f3626" />,
  },
  market: {
    wall: '#8ecbff',
    back: <><path d="M-600 330V170H984V330z" fill="#5fa8d8" /><g>{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${-24 + i * 36} 0h36v44q-18 22-36 0z`} fill={i % 2 ? '#fff' : '#e2492f'} />)}</g></>,
    front: <><path d="M-600 266H984V420H-600z" fill="#8a4b3a" /><g>{Array.from({ length: 13 }, (_, i) => <circle key={i} cx={4 + i * 31} cy="262" r="16" fill={i < 5 ? '#e2492f' : i < 9 ? '#5fd6a0' : '#ffc93c'} />)}</g></>,
  },
  office: { wall: '#39449a', back: <Window frame="#39449a" />, front: <><Table /><Mug /></> },
  phone: {
    wall: '#323c78',
    back: <><rect x="66" y="-46" width="252" height="420" rx="34" fill="#1b1030" /><rect x="80" y="-30" width="224" height="400" rx="22" fill="#8ecbff" /></>,
    front: <><circle cx="192" cy="300" r="24" fill="#e2492f" /><path d="M178 302q14-10 28 0" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" /></>,
  },
  club: {
    wall: '#0f5b63',
    back: <><path d="M118 340L142 20h100l34 320z" fill="#1b7780" /><path d="M192-80V0" stroke="#0a3f45" strokeWidth="6" /><path d="M132 34q60-68 120 0z" fill="#ffc93c" /></>,
    front: <><Table /><g transform="translate(112 258)">{Array.from({ length: 8 }, (_, i) => <rect key={i} x={i * 20} width="20" height="13" fill={i % 2 ? INK : '#fff'} />)}</g><path transform="translate(60 212) scale(1.15)" d="M12.5 38c-.2-8 7.5-9.5 8.7-15.8-2.3 1.7-4.7 2-6.2 3.9-1.3 1.7-3.5 2.1-5 .6-1.6-1.6-1.5-3.5-.3-5.3l5-8.2c.3-2.6 1-4.7 2.2-6.7l3.7 3.3C30 10.5 35.5 18.5 34.5 38z" fill="#fff" stroke={INK} strokeWidth="1.7" /></>,
  },
}

export interface Bubble {
  /** Who speaks. Shown above the text. */
  name?: string | undefined
  text: string
  lang?: string | undefined
}

/** A place, a character, and what they say. The drawing is decorative: the words are real text. */
export function Stage({ place, look, mood = 'smile', bubble, small = false }: { place: Place; look: Look; mood?: Mood; bubble?: Bubble | null; small?: boolean }) {
  const { wall, back, front } = SETS[place]
  return (
    <div className={`stage${small ? ' small-stage' : ''}`} style={{ '--wall': wall } as CSSProperties}>
      <svg className="art" viewBox="0 0 384 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        {back}
        <g transform="translate(212 158)"><Person look={look} mood={mood} /></g>
        {front}
      </svg>
      <div aria-live="polite">
        {bubble && (
          <p className="bubble" key={bubble.text}>
            {bubble.name && <small>{bubble.name}</small>}
            <span lang={bubble.lang}>{bubble.text}</span>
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
