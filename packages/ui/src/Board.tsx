import type { BoardMove, Cell } from '@opentrame/chess'
import { moveTrace } from '@opentrame/trace'
import type { Color, Square } from 'chess.js'
import { memo, useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Piece } from './pieces.tsx'
import { indexOf, pieceName, SQUARES } from './squares.ts'

const DRAG_START_PX = 7

export interface BoardTrace extends BoardMove {
  /** Hollow: the opponent's move. */
  hollow?: boolean
  animated?: boolean
}

interface Props {
  cells: Cell[]
  /** Colour that can move now. Null locks the board. */
  turn: Color | null
  targetsFrom: (from: Square) => Square[]
  onMove: (move: BoardMove) => void
  lastMove?: BoardMove | null
  checked?: Square | null
  traces?: BoardTrace[]
  /** Squares touched by the learner. With `onMark`, touching marks instead of playing. */
  marks?: ReadonlySet<Square>
  onMark?: ((square: Square) => void) | undefined
  /** After the answer: squares forgotten, and squares that were wrong. */
  missed?: readonly Square[]
  extra?: readonly Square[]
  /** The piece the text is about, and where it can go. */
  held?: Square | null
  shown?: readonly Square[]
  /** Squares the text is about. */
  look?: readonly Square[]
  /** Side at the bottom. */
  side?: Color
}

interface SquareProps {
  index: number
  /** Coordinates are written on the left column and on the bottom row. */
  showRank: boolean
  showFile: boolean
  cell: Cell
  movable: boolean
  selected: boolean
  target: boolean
  last: boolean
  held: boolean
  look: boolean
  checked: boolean
  mark: 'marked' | 'missed' | 'extra' | null
  focusable: boolean
}

/** Only the squares that change are drawn again. */
const BoardSquare = memo(function BoardSquare(p: SquareProps) {
  const name = SQUARES[p.index]!
  const label = [
    name,
    p.cell && pieceName(p.cell),
    p.checked && 'en échec',
    p.last && 'dernier coup',
    (p.held || p.look) && 'à regarder',
    p.target && 'coup possible',
    p.mark && { marked: 'choisie', missed: 'oubliée', extra: 'en trop' }[p.mark],
  ]
  const classes = [
    'square',
    (p.index + Math.floor(p.index / 8)) % 2 && 'dark',
    p.movable && 'movable',
    p.selected && 'selected',
    p.target && (p.cell ? 'capture' : 'target'),
    p.last && 'last',
    p.held && 'held',
    p.look && 'look',
    p.checked && 'checked',
    p.mark,
  ]
  return (
    <button
      type="button"
      className={classes.filter(Boolean).join(' ')}
      data-index={p.index}
      tabIndex={p.focusable ? 0 : -1}
      aria-label={label.filter(Boolean).join(', ')}
      aria-pressed={p.selected || p.mark === 'marked'}
    >
      {p.showRank && <i className="rank">{name[1]}</i>}
      {p.showFile && <i className="file">{name[0]}</i>}
      {p.cell && <Piece {...p.cell} />}
    </button>
  )
})

export function Board({ cells, turn, targetsFrom, onMove, lastMove, checked, traces = [], side = 'w', marks, onMark, missed = [], extra = [], held = null, shown = [], look = [] }: Props) {
  const board = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState<Square | null>(null)
  const [focus, setFocus] = useState(indexOf(side === 'w' ? 'e2' : 'e7'))
  const flipped = side === 'b'
  /** Place on screen of a square, and the reverse: both are the same operation. */
  const place = (index: number) => (flipped ? 63 - index : index)
  const drag = useRef<{ id: number; from: Square; x: number; y: number; piece: SVGElement | null; on: boolean } | null>(null)
  const dragEndedAt = useRef(-Infinity)

  useEffect(() => setSelected(null), [cells, turn])

  const targets = selected ? targetsFrom(selected) : []
  const isOwn = (square: Square) => turn !== null && cells[indexOf(square)]?.color === turn

  const tryMove = (from: Square, to: Square) => {
    if (!targetsFrom(from).includes(to)) return false
    setSelected(null)
    onMove({ from, to })
    return true
  }

  const tap = (index: number) => {
    const square = SQUARES[index]!
    setFocus(index)
    if (onMark) return onMark(square)
    if (selected && tryMove(selected, square)) return
    setSelected(isOwn(square) && square !== selected ? square : null)
  }

  const indexFrom = (target: EventTarget) => {
    const el = target instanceof Element ? target.closest<HTMLElement>('[data-index]') : null
    return el ? Number(el.dataset.index) : null
  }

  const onPointerDown = (e: PointerEvent) => {
    const index = indexFrom(e.target)
    if (index === null || drag.current || e.button !== 0) return
    const from = SQUARES[index]!
    if (!isOwn(from)) return
    const button = (e.target as Element).closest('[data-index]')!
    drag.current = {
      id: e.pointerId,
      from,
      x: e.clientX,
      y: e.clientY,
      piece: button.querySelector<SVGElement>('.piece'),
      on: false,
    }
  }

  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const [dx, dy] = [e.clientX - d.x, e.clientY - d.y]
    if (!d.on) {
      if (Math.hypot(dx, dy) < DRAG_START_PX) return
      d.on = true
      ;(e.target as Element).closest('[data-index]')?.setPointerCapture(e.pointerId)
      d.piece?.classList.add('dragged')
      setSelected(d.from)
    }
    /* Written straight to the element: React does not render during the drag. */
    if (d.piece) d.piece.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.15)`
  }

  const endDrag = useCallback(() => {
    const d = drag.current
    drag.current = null
    if (!d?.on) return null
    d.piece?.classList.remove('dragged')
    d.piece?.style.removeProperty('transform')
    dragEndedAt.current = performance.now()
    return d
  }, [])

  const onPointerUp = (e: PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return
    const d = endDrag()
    if (!d) return
    const box = board.current!.getBoundingClientRect()
    const file = Math.floor(((e.clientX - box.left) / box.width) * 8)
    const rank = Math.floor(((e.clientY - box.top) / box.height) * 8)
    const inside = file >= 0 && file < 8 && rank >= 0 && rank < 8
    const to = inside ? SQUARES[place(rank * 8 + file)]! : null
    /* Dropped elsewhere: the piece stays selected, a tap can finish the move. */
    if (to) tryMove(d.from, to)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key]
    if (!step) return
    e.preventDefault()
    const from = place(focus)
    const to = from + step
    if (to < 0 || to > 63) return
    if (Math.abs(step) === 1 && Math.floor(to / 8) !== Math.floor(from / 8)) return
    const next = place(to)
    setFocus(next)
    board.current?.querySelector<HTMLElement>(`[data-index="${next}"]`)?.focus({ preventScroll: true })
  }

  return (
    <div className="board-frame">
      <div
        ref={board}
        className="board"
        role="group"
        aria-label={onMark ? 'Échiquier. Touchez les cases demandées.' : 'Échiquier. Touchez une pièce, puis sa case d’arrivée.'}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        onClick={(e) => {
          const index = indexFrom(e.target)
          /* A mouse drag that ends on its own square also sends a click. */
          if (index !== null && performance.now() - dragEndedAt.current > 50) tap(index)
        }}
      >
        {SQUARES.map((_, at) => {
          const index = place(at)
          const square = SQUARES[index]!
          const cell = cells[index] ?? null
          return (
            <BoardSquare
              key={square}
              index={index}
              showRank={at % 8 === 0}
              showFile={at > 55}
              cell={cell}
              movable={isOwn(square)}
              selected={square === selected}
              target={targets.includes(square) || shown.includes(square)}
              held={square === held}
              look={look.includes(square)}
              last={square === lastMove?.from || square === lastMove?.to}
              checked={square === checked}
              mark={missed.includes(square) ? 'missed' : extra.includes(square) ? 'extra' : marks?.has(square) ? 'marked' : null}
              focusable={index === focus}
            />
          )
        })}
      </div>
      <svg className="board-traces" viewBox="0 0 8 8" aria-hidden="true">
        {traces.map((t) => {
          const shape = moveTrace(place(indexOf(t.from)), place(indexOf(t.to)), (s) => cells[place(s)] != null)
          const drawn = t.animated && !t.hollow ? ' drawn' : ''
          return (
            <g key={`${t.from}${t.to}`} className={t.hollow ? 'hollow' : 'solid'}>
              <path className={`rim${drawn}`} d={shape.line} pathLength={1} />
              <path className={`ink${drawn}`} d={shape.line} pathLength={1} />
              {t.hollow && <path className="core" d={shape.line} />}
              <path className="head" d={shape.head} />
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/** The same arrow as on the board, next to the name of who plays it. */
export const MoveMark = ({ hollow = false }: { hollow?: boolean }) => (
  <svg className="board-traces" viewBox="0 0 1.5 .6" aria-hidden="true">
    <g className={hollow ? 'hollow' : undefined}>
      <path className="rim" d="M.2 .3H1.1" /><path className="ink" d="M.2 .3H1.1" />
      {hollow && <path className="core" d="M.2 .3H1.1" />}
      <path className="head" d="M1.05 .08L1.4 .3L1.05 .52Z" />
    </g>
  </svg>
)
