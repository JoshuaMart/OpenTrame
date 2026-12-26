import type { PieceSymbol } from 'chess.js'
import type { ReactNode } from 'react'
import type { Cell } from '@opentrame/chess'

/** Drawn for OpenTrame (mockup D). */
const SHAPES: Record<PieceSymbol, ReactNode> = {
  p: <path d="M22.5 8.5a5.6 5.6 0 0 1 3.7 9.8h2.3v3h-2.6c.4 5.6 2.4 8.6 6.6 11.2V38h-20v-5.5c4.2-2.6 6.2-5.6 6.6-11.2h-2.6v-3h2.3a5.6 5.6 0 0 1 3.7-9.8z" />,
  r: (
    <>
      <path d="M11 8h5v3.5h4V8h5v3.5h4V8h5v9l-3.5 3v10l3.5 3v5H11v-5l3.5-3V20L11 17z" />
      <path className="detail" d="M14.5 20h16M14.5 30h16" />
    </>
  ),
  n: (
    <>
      <path d="M12.5 38c-.2-8 7.5-9.5 8.7-15.8-2.3 1.7-4.7 2-6.2 3.9-1.3 1.7-3.5 2.1-5 .6-1.6-1.6-1.5-3.5-.3-5.3l5-8.2c.3-2.6 1-4.7 2.2-6.7l3.7 3.3C30 10.5 35.5 18.5 34.5 38z" />
      <path className="detail" d="M26 14.5c3.6 4.2 5 9.5 4.8 17" />
      <circle className="eye" cx="18.3" cy="15.8" r="1.5" />
    </>
  ),
  b: (
    <>
      <circle cx="22.5" cy="7.5" r="2.6" />
      <path d="M22.5 10c5 4 8 8 8 12 0 3-1.5 5.3-3.8 6.8l1.3 4.2H33V38H12v-5h5l1.3-4.2c-2.3-1.5-3.8-3.8-3.8-6.8 0-4 3-8 8-12z" />
      <path className="detail" d="M22.5 15.5v8M18.8 19.3h7.4M18.3 29h8.4" />
    </>
  ),
  q: (
    <>
      <path d="M8 13.5l6 8 2-11.5 5 10.5L22.5 8l1.5 12.5 5-10.5 2 11.5 6-8-4 17.5 1 2V38H11v-5l1-2z" />
      <circle cx="8" cy="12" r="2.3" />
      <circle cx="16" cy="9" r="2.3" />
      <circle cx="22.5" cy="7" r="2.3" />
      <circle cx="29" cy="9" r="2.3" />
      <circle cx="37" cy="12" r="2.3" />
      <path className="detail" d="M12 31h21" />
    </>
  ),
  k: (
    <>
      <path className="cross" d="M22.5 4v10M18.5 8h8" />
      <path d="M22.5 13c2.5 0 4 2 3.3 5.5C29 15 37 15.5 37 22c0 4-3 6.5-4.5 9l.5 2v5H12v-5l.5-2C11 28.5 8 26 8 22c0-6.5 8-7 11.2-3.5C18.5 15 20 13 22.5 13z" />
      <path className="detail" d="M12.5 31h20M22.5 18.5V28" />
    </>
  ),
}

export const Piece = ({ type, color }: NonNullable<Cell>) => (
  <svg className={`piece ${color === 'w' ? 'white' : 'black'}`} viewBox="0 0 45 45" aria-hidden="true">
    {SHAPES[type]}
  </svg>
)
