import type { Color, Square } from 'chess.js'
import { memo, useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { indexOf, pieceName, SQUARES, type Cell, type Move } from './chess.ts'
import { Piece } from './pieces.tsx'
import { moveTrace } from './trace.ts'

const DRAG_START_PX = 7

export interface BoardTrace extends Move {
  /** Hollow: the opponent's move. */
  hollow?: boolean
  animated?: boolean
}

export interface BoardActivity {
  onDragStart?: () => void
  onDragEnd?: () => void
  onTap?: () => void
  onInputDelay?: (ms: number) => void
}

interface Props {
  cells: Cell[]
  /** Colour that can move now. Null locks the board. */
  turn: Color | null
  targetsFrom: (from: Square) => Square[]
  onMove: (move: Move) => void
  lastMove?: Move | null
  checked?: Square | null
  traces?: BoardTrace[]
  activity?: BoardActivity
}

interface SquareProps {
  index: number
  cell: Cell
  movable: boolean
  selected: boolean
  target: boolean
  last: boolean
  checked: boolean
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
    p.target && 'coup possible',
  ]
  const classes = [
    'square',
    (p.index + Math.floor(p.index / 8)) % 2 && 'dark',
    p.movable && 'movable',
    p.selected && 'selected',
    p.target && (p.cell ? 'capture' : 'target'),
    p.last && 'last',
    p.checked && 'checked',
  ]
  return (
    <button
      type="button"
      className={classes.filter(Boolean).join(' ')}
      data-index={p.index}
      tabIndex={p.focusable ? 0 : -1}
      aria-label={label.filter(Boolean).join(', ')}
      aria-pressed={p.selected}
    >
      {p.index % 8 === 0 && <i className="rank">{name[1]}</i>}
      {p.index > 55 && <i className="file">{name[0]}</i>}
      {p.cell && <Piece {...p.cell} />}
    </button>
  )
})

export function Board({ cells, turn, targetsFrom, onMove, lastMove, checked, traces = [], activity }: Props) {
  const board = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState<Square | null>(null)
  const [focus, setFocus] = useState(indexOf('e2'))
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
    activity?.onTap?.()
    setFocus(index)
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
      activity?.onDragStart?.()
    }
    /* Written straight to the element: React does not render during the drag. */
    if (d.piece) d.piece.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.15)`
    activity?.onInputDelay?.(performance.now() - e.timeStamp)
  }

  const endDrag = useCallback(() => {
    const d = drag.current
    drag.current = null
    if (!d?.on) return null
    d.piece?.classList.remove('dragged')
    d.piece?.style.removeProperty('transform')
    dragEndedAt.current = performance.now()
    activity?.onDragEnd?.()
    return d
  }, [activity])

  const onPointerUp = (e: PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return
    const d = endDrag()
    if (!d) return
    const box = board.current!.getBoundingClientRect()
    const file = Math.floor(((e.clientX - box.left) / box.width) * 8)
    const rank = Math.floor(((e.clientY - box.top) / box.height) * 8)
    const inside = file >= 0 && file < 8 && rank >= 0 && rank < 8
    const to = inside ? SQUARES[rank * 8 + file]! : null
    /* Dropped elsewhere: the piece stays selected, a tap can finish the move. */
    if (to) tryMove(d.from, to)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = focus + step
    if (next < 0 || next > 63) return
    if (Math.abs(step) === 1 && Math.floor(next / 8) !== Math.floor(focus / 8)) return
    setFocus(next)
    board.current?.querySelector<HTMLElement>(`[data-index="${next}"]`)?.focus({ preventScroll: true })
  }

  return (
    <div className="board-frame">
      <div
        ref={board}
        className="board"
        role="group"
        aria-label="Échiquier. Touchez une pièce, puis sa case d’arrivée."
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
        {cells.map((cell, index) => {
          const square = SQUARES[index]!
          return (
            <BoardSquare
              key={square}
              index={index}
              cell={cell}
              movable={isOwn(square)}
              selected={square === selected}
              target={targets.includes(square)}
              last={square === lastMove?.from || square === lastMove?.to}
              checked={square === checked}
              focusable={index === focus}
            />
          )
        })}
      </div>
      <svg className="board-traces" viewBox="0 0 8 8" aria-hidden="true">
        {traces.map((t) => {
          const shape = moveTrace(indexOf(t.from), indexOf(t.to), (s) => cells[s] != null)
          return (
            <g key={`${t.from}${t.to}`} className={t.hollow ? 'hollow' : 'solid'}>
              <path d={shape.line} pathLength={1} className={t.animated && !t.hollow ? 'drawn' : ''} />
              <path d={shape.arrow} />
              {t.hollow ? (
                <>
                  <path className="core" d={shape.line} />
                  <path className="core" d={shape.arrow} />
                </>
              ) : (
                <circle cx={shape.start[0]} cy={shape.start[1]} r=".12" />
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
