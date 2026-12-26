import type { ReactNode } from 'react'

/* Places. Far layers are paler and closer to the wall, near ones are darker: the character stays the clearest thing on screen. */

const INK = '#1b1030'
const Grad = ({ id, from, to }: { id: string; from: string; to: string }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient>
)
const Lit = ({ at, fill = '#ffe2a0' }: { at: [number, number][]; fill?: string }) => <g fill={fill}>{at.map(([x, y]) => <rect key={`${x} ${y}`} x={x} y={y} width="8" height="12" rx="1.5" />)}</g>

const Sky = () => (
  <>
    <Grad id="dusk" from="#f7b56f" to="#ffe3ad" />
    <rect x="-600" y="-600" width="1600" height="700" fill="#f7b56f" />
    <rect x="-600" y="-20" width="1600" height="360" fill="url(#dusk)" />
    <circle cx="86" cy="84" r="58" fill="#fff3d2" opacity=".35" /><circle cx="86" cy="84" r="34" fill="#fff3d2" />
    <path d="M250 40h54q12 0 12 8t-12 8h-90q-10 0-10-7t10-7h14q6-14 22-2zM-8 32h44q10 0 10 6t-10 6h-60" fill="#fff3d2" opacity=".55" />
    <path d="M-600 340V190H-20l22-24 22 24h20v-28l14-10 14 10v28h40v-60l10-34 10 34v60h22v-60l10-34 10 34v60h48l26-28 26 28h40v-20h40v20h624v150z" fill="#efa06c" />
    <path d="M-600 340V232H-40v-30l30-26 30 26v18h38v-26h12v26h34v-34l32-28 32 28v34h60v-20l28-24 28 24v-26h12v40h42v-26l34-28 34 28v26h600v120z" fill="#d3704f" />
    <Lit at={[[-14, 204], [6, 204], [120, 196], [140, 196], [120, 218], [246, 212], [344, 214], [364, 214]]} />
    <path d="M-600 340V276H16v-24h52v24h34v-34l26-22 26 22v34h132v-30h58v30h648v64z" fill="#a34a40" />
    <Lit at={[[28, 262], [48, 262], [116, 250], [134, 250], [300, 260], [322, 260]]} fill="#ffcf7d" />
  </>
)

const Window = ({ x = 26, y = 8, w = 332, h = 226, frame, sill = true, children }: { x?: number; y?: number; w?: number; h?: number; frame: string; sill?: boolean; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}><g transform={`scale(${w / 384})`}>{children ?? <Sky />}</g><path d={`M0 0h${w * 0.34}L${w * 0.1} ${h}H0z`} fill="#fff" opacity=".12" /></svg>
    <rect width={w} height={h} rx="4" fill="none" stroke={frame} strokeWidth="8" />
    <path d={`M${w / 2} 0v${h}`} stroke={frame} strokeWidth="5" />
    {sill && <rect x="-12" y={h} width={w + 24} height="9" rx="3" fill={frame} />}
  </g>
)

/** A lamp and the light it gives. */
const Lamp = ({ x, y = 34, shade = '#f2b544', cord }: { x: number; y?: number; shade?: string; cord: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0-600V-22" stroke={cord} strokeWidth="3" />
    <path d="M-26 0L-80 170H80L26 0z" fill="#ffe9b8" opacity=".1" />
    <path d="M-28 2C-28-14-16-24 0-24S28-14 28 2z" fill={shade} /><path d="M8-23C20-20 28-12 28 2H14C16-8 14-18 8-23z" fill={INK} opacity=".18" />
    <ellipse cy="3" rx="10" ry="6" fill="#fff6dc" />
  </g>
)

const Table = ({ top = '#b9714f', side = '#8d4f39' }: { top?: string; side?: string }) => (
  <>
    <rect x="-600" y="276" width="1600" height="260" fill={side} />
    <rect x="-600" y="270" width="1600" height="15" rx="3" fill={top} />
    <rect x="-600" y="285" width="1600" height="7" fill={INK} opacity=".18" />
  </>
)
const Mug = ({ x = 58 }: { x?: number }) => (
  <g transform={`translate(${x} 232)`}>
    <path d="M16-10q-6-8 0-16t0-16M30-10q-6-8 0-16t0-16" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".45" />
    <ellipse cx="24" cy="42" rx="38" ry="6" fill="#d9d3e4" />
    <path d="M42 8h6q10 0 10 9t-10 9h-6" fill="none" stroke="#e7e2f0" strokeWidth="5" />
    <path d="M0 0h46v20q0 20-16 20H16Q0 40 0 20z" fill="#fff" /><path d="M32 0h14v20q0 20-16 20h-6q10-6 8-40z" fill="#d9d3e4" />
    <ellipse cx="23" cy="1" rx="23" ry="5" fill="#7a4630" />
  </g>
)

type Thing = 'cup' | 'jar' | 'bottle' | 'books' | 'plant' | 'bowl' | 'gap'
const THINGS: Record<Thing, (c: string) => ReactNode> = {
  cup: (c) => <path d="M2-18h20v10q0 8-8 8H10q-8 0-8-8zM22-15h4q4 0 4 4t-4 4h-4" fill={c} />,
  jar: (c) => <><rect x="2" y="-30" width="22" height="30" rx="5" fill={c} /><rect x="4" y="-36" width="18" height="7" rx="2" fill={INK} opacity=".35" /><rect x="6" y="-20" width="14" height="10" rx="1.5" fill="#fff" opacity=".7" /></>,
  bottle: (c) => <><path d="M6 0q-3 0-3-3v-22q0-5 5-8v-11h8v11q5 3 5 8v22q0 3-3 3z" fill={c} /><rect x="5" y="-20" width="14" height="10" fill="#fff" opacity=".6" /></>,
  books: (c) => <><rect width="8" height="34" y="-34" rx="1.5" fill={c} /><rect x="9" width="7" height="30" y="-30" rx="1.5" fill="#e9dfc8" /><rect x="17" width="9" height="36" y="-36" rx="1.5" fill="#4d5a8f" /><rect x="29" width="7" height="32" y="-32" rx="1.5" fill={c} transform="rotate(12 29 0)" /></>,
  plant: () => <><path d="M14-14C2-22 0-34 2-42C12-38 15-28 14-14ZM14-14C12-30 18-44 28-48C32-36 26-22 14-14ZM14-14C22-24 32-26 40-24C36-14 26-10 14-14Z" fill="#6fae7c" /><path d="M4-16h20l-3 16H7z" fill="#c8674a" /></>,
  bowl: (c) => <path d="M0-14h28q0 14-14 14T0-14z" fill={c} />,
  gap: () => null,
}
const Shelf = ({ y, board, items }: { y: number; board: string; items: [Thing, number, string?][] }) => (
  <g>
    {items.map(([t, x, c = '#fff']) => <g key={x} transform={`translate(${x} ${y})`}>{THINGS[t](c)}</g>)}
    <rect x="-600" y={y} width="1600" height="7" fill={board} /><rect x="-600" y={y + 7} width="1600" height="8" fill={INK} opacity=".12" />
  </g>
)

const Sign = ({ children }: { children: string }) => (
  <g>
    <path d="M130-600V6M254-600V6" stroke={INK} strokeWidth="2.5" opacity=".5" />
    <rect x="102" y="4" width="180" height="38" rx="6" fill="#f7f5fc" /><rect x="102" y="34" width="180" height="8" rx="4" fill={INK} opacity=".1" />
    <text x="192" y="30" textAnchor="middle" className="sign">{children}</text>
  </g>
)
export const PLACES = ['party', 'stairs', 'classroom', 'street', 'bus', 'station', 'train', 'hotel', 'airport', 'cafe', 'restaurant', 'shop', 'market', 'office', 'phone', 'club'] as const
export type Place = (typeof PLACES)[number]

/** Screens take a deep colour from the place. A light or orange wall needs another one: text has to stay readable on it. */
const DEEP: Partial<Record<Place, string>> = { street: '#7d3f63', market: '#2f7391', classroom: '#8c4436', shop: '#96404a', phone: '#4a5590', train: '#574c94', bus: '#96323f' }
export const tintOf = (place: Place) => DEEP[place] ?? SETS[place].wall

/** Colour of the wall, what is behind the character, and what is in front. */
export const SETS: Record<Place, { wall: string; back: ReactNode; front: ReactNode }> = {
  party: {
    wall: '#7c3446',
    back: (
      <>
        <rect x="24" y="44" width="70" height="88" rx="3" fill="#e9c9a4" /><rect x="32" y="52" width="54" height="72" fill="#3f6b78" /><path d="M32 124V96l18-16 14 14 10-8 12 12v26z" fill="#e8926a" /><circle cx="70" cy="68" r="7" fill="#ffe3ad" />
        <path d="M-60 0C40 64 150 60 214 26S350 10 460 40" fill="none" stroke="#4a1b2b" strokeWidth="2.5" />
        {[[-10, 24], [38, 42], [88, 50], [138, 48], [186, 37], [236, 21], [286, 18], [336, 22], [384, 28]].map(([x, y]) => <g key={x}><circle cx={x} cy={y! + 9} r="17" fill="#ffd98a" opacity=".18" /><circle cx={x} cy={y! + 9} r="6.5" fill="#ffe3a3" /></g>)}
        <Shelf y={190} board="#5a2232" items={[['books', 14, '#d9775c'], ['plant', 62], ['jar', 112, '#8fc3c0'], ['books', 276, '#e0a24a'], ['bowl', 326, '#f2e6d5'], ['books', 364, '#d9775c']]} />
      </>
    ),
    front: <><Table top="#b9714f" side="#5e2c30" /><g transform="translate(46 222)"><path d="M0 0h26l-3 48H3z" fill="#fff" opacity=".35" /><path d="M1 14h24l-2 34H3z" fill="#f2a65a" /></g><g transform="translate(318 236)"><ellipse cx="22" cy="34" rx="40" ry="7" fill="#f7f5fc" /><path d="M-6 30q6-26 28-26t28 26z" fill="#e6b06a" /><path d="M-6 30q6-26 28-26l-6 26z" fill="#f3c988" /></g></>,
  },
  stairs: {
    wall: '#2f6f73',
    back: <><path d="M-600 330V270H-10v-40h64v-40h64v-40h64V110h64V70h64V30h64V-10h700v340z" fill="#275f63" /><path d="M-10 230h64v7h-64zM54 190h64v7H54zM118 150h64v7h-64z" fill="#4a8d8f" /><rect x="262" y="70" width="104" height="220" rx="5" fill="#1d4b4f" /><rect x="270" y="78" width="88" height="212" rx="3" fill="#d9775c" /><path d="M280 96h68v66h-68zM280 182h68v90h-68z" fill="none" stroke="#b85a45" strokeWidth="5" /><circle cx="282" cy="174" r="5" fill="#ffd98a" /><text x="314" y="134" textAnchor="middle" className="sign light">6</text><Lamp x={96} y={26} cord="#1d4b4f" /></>,
    front: null,
  },
  classroom: {
    wall: '#b9694a',
    back: <><rect x="22" y="2" width="340" height="168" rx="5" fill="#7d4431" /><rect x="31" y="11" width="322" height="150" rx="2" fill="#2d5c51" /><g stroke="#e6f3ea" strokeWidth="3.2" strokeLinecap="round" opacity=".7"><path d="M54 44h92M54 66h64M54 88h78M260 44h66M272 66h46M264 88h56" /></g><rect x="120" y="162" width="150" height="7" fill="#96543c" /></>,
    front: <><Table /><g transform="translate(40 236)"><rect y="22" width="62" height="12" rx="2" fill="#4d5a8f" /><rect x="6" y="10" width="54" height="12" rx="2" fill="#e9dfc8" /><rect x="2" y="-2" width="58" height="12" rx="2" fill="#d9775c" /></g></>,
  },
  street: {
    wall: '#f7b56f',
    back: <><Sky /><g transform="translate(330 0)"><path d="M0 340V92" stroke="#2c2a4e" strokeWidth="7" /><path d="M-13 92h26M-9 40h18" stroke="#2c2a4e" strokeWidth="5" strokeLinecap="round" /><circle cy="66" r="36" fill="#ffe9b8" opacity=".35" /><path d="M-13 88L-10 44H10L13 88z" fill="#fff0c9" /><path d="M-14 42L0 26 14 42z" fill="#2c2a4e" /></g></>,
    front: null,
  },
  bus: {
    wall: '#a83840',
    back: <><Window x={18} y={16} w={348} h={180} frame="#7f2630" sill={false} /><rect x="146" y="-24" width="92" height="30" rx="5" fill="#241a2e" /><text x="192" y="-1" textAnchor="middle" className="sign lit">26</text></>,
    front: <><path d="M-600 268H1000V540H-600z" fill="#7f2630" /><rect x="-600" y="262" width="1600" height="10" fill="#c65a5c" /><circle cx="78" cy="280" r="54" fill="none" stroke="#241a2e" strokeWidth="11" /><circle cx="78" cy="280" r="54" fill="none" stroke="#fff" strokeWidth="2" opacity=".18" /></>,
  },
  station: {
    wall: '#3d5c9c',
    back: <><Sign>TICKETS</Sign><rect x="22" y="62" width="340" height="206" rx="8" fill="#2c4479" /><rect x="32" y="72" width="320" height="196" rx="4" fill="#6f8fc7" /><path d="M32 72h120L70 268H32z" fill="#fff" opacity=".1" /><rect x="46" y="88" width="112" height="74" rx="4" fill="#1d2547" /><g fill="#ffd98a"><rect x="54" y="97" width="28" height="6" rx="2" /><rect x="54" y="113" width="28" height="6" rx="2" /><rect x="54" y="129" width="28" height="6" rx="2" /><rect x="54" y="145" width="28" height="6" rx="2" /></g><g fill="#c9d6f2"><rect x="90" y="97" width="58" height="6" rx="2" /><rect x="90" y="113" width="42" height="6" rx="2" /><rect x="90" y="129" width="52" height="6" rx="2" /><rect x="90" y="145" width="36" height="6" rx="2" /></g><circle cx="316" cy="112" r="24" fill="#f7f5fc" stroke="#2c4479" strokeWidth="5" /><path d="M316 98v14l9 6" fill="none" stroke="#1d2547" strokeWidth="3.4" strokeLinecap="round" /></>,
    front: <><Table top="#7f9fd6" side="#28407a" /><g transform="translate(44 246) rotate(-8)"><rect width="62" height="24" rx="3" fill="#ffe3a3" /><path d="M46 2v20" stroke={INK} strokeWidth="2" strokeDasharray="3 3" opacity=".5" /><path d="M8 9h28M8 16h18" stroke={INK} strokeWidth="2.4" opacity=".5" /></g></>,
  },
  train: {
    wall: '#4b4378',
    back: <Window x={18} y={10} w={348} h={184} frame="#332c58" sill={false}><Grad id="day" from="#9ccbe8" to="#fbe6bf" /><rect width="384" height="330" fill="url(#day)" /><circle cx="96" cy="66" r="24" fill="#fff6dc" /><path d="M0 150Q70 96 150 132T300 112T384 126V330H0z" fill="#a9c9a0" /><path d="M0 178Q110 130 210 166T384 154V330H0z" fill="#7fb083" /><path d="M0 204Q130 172 250 196T384 188V330H0z" fill="#568c6b" /><path d="M300 168v-22M292 150l8-26 8 26zM326 172v-18M319 158l7-22 7 22z" stroke="#3d6d54" strokeWidth="3" fill="#3d6d54" /></Window>,
    front: <><path d="M-600 330V214H-10q26 0 30 26l8 90zM1000 330V214H394q-26 0-30 26l-8 90z" fill="#c8604f" /><path d="M-600 222H-12q18 0 22 18M1000 222H396q-18 0-22 18" fill="none" stroke="#e58a72" strokeWidth="5" /></>,
  },
  hotel: {
    wall: '#7d4a70',
    back: (
      <>
        <rect x="34" y="50" width="316" height="124" rx="5" fill="#54304c" />
        <g>{[0, 1, 2, 3, 4, 5].flatMap((i) => [0, 1].map((j) => <g key={`${i}${j}`} transform={`translate(${42 + i * 51} ${58 + j * 56})`}><rect width="45" height="50" rx="3" fill="#6b3e60" /><rect width="45" height="7" fill={INK} opacity=".2" />{(i + j) % 3 !== 1 && <><circle cx="22" cy="17" r="5" fill="none" stroke="#e8b85c" strokeWidth="3" /><path d="M22 22v18M22 34h6" stroke="#e8b85c" strokeWidth="3" strokeLinecap="round" /></>}</g>))}</g>
        <Sign>HOTEL</Sign>
      </>
    ),
    front: <><Table top="#e8b85c" side="#54304c" /><g transform="translate(66 250)"><path d="M-22 18C-22-2-10-10 0-10S22-2 22 18z" fill="#f2cd7c" /><path d="M6-9C16-6 22 2 22 18H10C12 6 10-4 6-9z" fill="#c9923f" /><circle cy="-14" r="4.5" fill="#f2cd7c" /><rect x="-27" y="17" width="54" height="5" rx="2" fill="#3b2036" /></g></>,
  },
  airport: {
    wall: '#3a7f9c',
    back: <><Window x={18} y={56} w={348} h={156} frame="#265d75" sill={false}><Grad id="day" from="#9ccbe8" to="#fbe6bf" /><rect width="384" height="330" fill="url(#day)" /><path d="M0 142h384v60H0z" fill="#9fb0a8" /><path d="M14 118q-8-10 12-14l196-8 40-44h20l-12 44 34 4q8 12-22 18z" fill="#fff" /><path d="M26 104q120 14 262 6l-6 8H14q-6-8 12-14z" fill="#cdd7e3" /><path d="M120 110l-52 40h24l84-40z" fill="#d9775c" /></Window><Sign>CHECK-IN</Sign></>,
    front: <><Table top="#8dc0d6" side="#265d75" /><g transform="translate(34 226)"><rect y="6" width="60" height="42" rx="6" fill="#c8604f" /><path d="M20 6v-8q0-5 5-5h10q5 0 5 5v8" fill="none" stroke="#7d3529" strokeWidth="4" /><path d="M14 6v42M46 6v42" stroke="#7d3529" strokeWidth="4" /></g></>,
  },
  cafe: {
    wall: '#3c7a62',
    back: (
      <>
        <Shelf y={84} board="#285746" items={[['cup', 14], ['cup', 48], ['jar', 84, '#d9775c'], ['jar', 114, '#e8b85c'], ['bottle', 262, '#8fc3c0'], ['bottle', 290, '#e8b85c'], ['cup', 322], ['plant', 356]]} />
        <Shelf y={172} board="#285746" items={[['bowl', 10, '#f2e6d5'], ['bowl', 44, '#f2e6d5'], ['plant', 84], ['bottle', 276, '#d9775c'], ['jar', 306, '#f2e6d5'], ['jar', 338, '#8fc3c0']]} />
        <Lamp x={60} y={-14} cord="#285746" /><Lamp x={330} y={-14} cord="#285746" />
      </>
    ),
    front: <><Table /><Mug /></>,
  },
  restaurant: {
    wall: '#5f3354',
    back: <><Window x={20} y={40} w={150} h={140} frame="#40203a"><rect width="384" height="380" fill="#232a5c" /><circle cx="110" cy="84" r="40" fill="#fff0c9" /><path d="M0 380V230h70v-50h70v80h50V150h90v90h50v-40h54v180z" fill="#3a4384" /></Window><Lamp x={60} y={14} cord="#40203a" /><Lamp x={330} y={22} cord="#40203a" /><rect x="286" y="92" width="76" height="58" rx="3" fill="#e8b85c" /><rect x="293" y="99" width="62" height="44" fill="#a9503f" /><circle cx="324" cy="121" r="13" fill="#e8b85c" /></>,
    front: <><Table top="#fff" side="#e4dded" /><ellipse cx="80" cy="274" rx="46" ry="8" fill="#cfc6dd" /><ellipse cx="80" cy="271" rx="44" ry="7" fill="#fff" /><g transform="translate(330 208)" fill="none"><path d="M-16-4h32q0 32-16 32T-16-4z" fill="#fff" opacity=".45" /><path d="M-14 8h28q-2 20-14 20T-14 8z" fill="#a2304a" /><path d="M0 28v34M-12 63h24" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" /></g></>,
  },
  shop: {
    wall: '#b85a45',
    back: <><rect x="-600" y="22" width="1600" height="6" rx="3" fill="#5c261f" /><g>{['#8fb8d6', '#e8b85c', '#f2e6d5', '#7fb083', '#4d5a8f', '#e8b85c'].map((c, i) => <g key={i} transform={`translate(${2 + i * 66} 28)`}><path d="M27 0q0 8 7 9" fill="none" stroke="#5c261f" strokeWidth="3" /><path d="M0 24l20-14q10 8 18 0l20 14-9 20-9-5v80H18V39l-9 5z" fill={c} /><path d="M38 10l20 14-9 20-9-5v80H30q6-50 2-106z" fill={INK} opacity=".14" /></g>)}</g></>,
    front: <><Table top="#f0c386" side="#7d3529" /><g transform="translate(40 226)"><path d="M0 8h52l4 42H-4z" fill="#f2e6d5" /><path d="M38 8h14l4 42H36z" fill="#d8c6ae" /><path d="M14 14v-8q0-10 12-10T38 6v8" fill="none" stroke="#7d3529" strokeWidth="3.4" /></g></>,
  },
  market: {
    wall: '#a9cfe0',
    back: <><path d="M-600 340V150H1000V340z" fill="#86b3c9" /><path d="M30 340V40M354 340V40" stroke="#7d4431" strokeWidth="9" /><rect x="-600" y="-10" width="1600" height="20" fill="#a33c3c" /><g>{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${-240 + i * 32} 8h32v34q0 14-16 14t-16-14z`} fill={i % 2 ? '#f7f1e6' : '#cf5548'} />)}</g></>,
    front: <><path d="M-600 276H1000V540H-600z" fill="#7d4431" /><path d="M-600 276H1000v12H-600z" fill="#a8654a" /><g>{Array.from({ length: 14 }, (_, i) => { const c = i < 5 ? ['#cf5548', '#a33c3c'] : i < 9 ? ['#8db36a', '#6c9150'] : ['#ecae4b', '#c98a2c']; return <g key={i}><circle cx={-6 + i * 30} cy="264" r="16" fill={c[1]} /><circle cx={-8 + i * 30} cy="262" r="13.5" fill={c[0]} /></g> })}</g></>,
  },
  office: { wall: '#4a5590', back: <><Window x={26} y={8} w={332} h={190} frame="#333c70" /></>, front: <><Table /><Mug /></> },
  phone: {
    wall: '#39406f',
    back: <><rect x="66" y="-46" width="252" height="430" rx="36" fill="#14132a" /><rect x="76" y="-34" width="232" height="420" rx="26" fill="#86b3c9" /><path d="M76 120q60-30 120 0t112-10v276H76z" fill="#6f9db5" /></>,
    front: <><circle cx="192" cy="300" r="24" fill="#cf4a42" /><path d="M178 303q14-10 28 0" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" /></>,
  },
  club: {
    wall: '#23626a',
    back: (
      <>
        <Shelf y={106} board="#154850" items={[['books', 10, '#d9775c'], ['books', 52, '#e8b85c'], ['plant', 98], ['books', 290, '#d9775c'], ['books', 336, '#8fc3c0']]} />
        <g transform="translate(262 106)"><path d="M-9-38h18v10q0 12-9 12t-9-12zM-9-34h-7q0 12 8 13M9-34h7q0 12-8 13M0-16v8M-9-1h18v-7H-9z" fill="#e8b85c" stroke="#e8b85c" strokeWidth="2.4" fillRule="evenodd" /></g>
        <g transform="translate(20 134)"><rect width="66" height="66" rx="3" fill="#e9c9a4" /><g transform="translate(7 7)">{Array.from({ length: 16 }, (_, i) => <rect key={i} x={(i % 4) * 13} y={Math.floor(i / 4) * 13} width="13" height="13" fill={(i + Math.floor(i / 4)) % 2 ? '#8a5a40' : '#f2e6d5'} />)}</g></g>
        <Lamp x={212} y={-6} cord="#154850" />
      </>
    ),
    front: (
      <>
        <Table />
        <g transform="translate(104 262)"><path d="M14 0H202L216 18H0z" fill="#f2e6d5" />{Array.from({ length: 8 }, (_, i) => <path key={i} d={i % 2 ? `M${14 + i * 23.5} 0h23.5L${(i + 1) * 27 - (i > 3 ? 0 : 0)} 9.5h-25z` : `M${7 + i * 25.2} 9h25.2l${i > 3 ? 2 : -1} 9h-27z`} fill="#6d4433" />)}<path d="M0 18H216v7H0z" fill="#8a5a40" /></g>
        <path transform="translate(52 204) scale(1.6)" d="M12.5 38c-.2-8 7.5-9.5 8.7-15.8-2.3 1.7-4.7 2-6.2 3.9-1.3 1.7-3.5 2.1-5 .6-1.6-1.6-1.5-3.5-.3-5.3l5-8.2c.3-2.6 1-4.7 2.2-6.7l3.7 3.3C30 10.5 35.5 18.5 34.5 38z" fill="#fbf4e6" />
        <path transform="translate(52 204) scale(1.6)" d="M22 11C30 11 35.5 18.5 34.5 38H25C28 28 27 18 22 11z" fill="#d9c7ab" />
        <circle cx="75" cy="231" r="2.4" fill={INK} />
      </>
    ),
  },
}
