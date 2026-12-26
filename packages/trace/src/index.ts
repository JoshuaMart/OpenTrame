/** Geometry of the lines. Returns data only: no DOM, no React. */
export type Point = readonly [x: number, y: number]
export type SkillState = 'mastered' | 'fragile' | 'unseen'
export type Tense = 'present' | 'perfect' | 'past'

const r1 = (n: number) => Math.round(n * 100) / 100
const at = <T>(list: readonly T[], i: number): T => {
  const item = list.at(i)
  if (item === undefined) throw new RangeError(`No item at ${i}`)
  return item
}

/** Broken line with rounded corners. */
export function roundedPath(input: readonly Point[], radius: number): string {
  const p = input.filter((q, i) => !i || Math.hypot(q[0] - at(input, i - 1)[0], q[1] - at(input, i - 1)[1]) > 1e-3)
  let d = `M${r1(at(p, 0)[0])} ${r1(at(p, 0)[1])}`
  for (let i = 1; i < p.length; i++) {
    const [x, y] = at(p, i)
    const next = p[i + 1]
    if (!next) return `${d}L${r1(x)} ${r1(y)}`
    const prev = at(p, i - 1)
    const before = Math.hypot(x - prev[0], y - prev[1])
    const after = Math.hypot(next[0] - x, next[1] - y)
    const k = Math.min(radius, before / 2, after / 2)
    const a = [x + ((prev[0] - x) / before) * k, y + ((prev[1] - y) / before) * k] as const
    const b = [x + ((next[0] - x) / after) * k, y + ((next[1] - y) / after) * k] as const
    d += `L${r1(a[0])} ${r1(a[1])}Q${r1(x)} ${r1(y)} ${r1(b[0])} ${r1(b[1])}`
  }
  return d
}

/** Curve through every point that never adds a dip that is not in the data. */
function monotoneCurve(p: readonly Point[]) {
  const slopes = p.slice(1).map((q, i) => (q[1] - at(p, i)[1]) / (q[0] - at(p, i)[0]))
  const tangents = p.map((_, i) => {
    if (i === 0) return at(slopes, 0)
    if (i === p.length - 1) return at(slopes, -1)
    const [s, t] = [at(slopes, i - 1), at(slopes, i)]
    return s * t <= 0 ? 0 : (2 * s * t) / (s + t)
  })
  return (from: number, to: number, start = `M${r1(at(p, from)[0])} ${r1(at(p, from)[1])}`) => {
    let d = start
    for (let i = from; i < to; i++) {
      const [a, b] = [at(p, i), at(p, i + 1)]
      const h = (b[0] - a[0]) / 3
      d += `C${r1(a[0] + h)} ${r1(a[1] + at(tangents, i) * h)} ${r1(b[0] - h)} ${r1(b[1] - at(tangents, i + 1) * h)} ${r1(b[0])} ${r1(b[1])}`
    }
    return d
  }
}

export interface ProgressTrace {
  past: string
  fragile: string[]
  unseen: string
  masteredDots: Point[]
  unseenDots: Point[]
  here: Point
  goal: Point
  isNew: boolean
}

export interface HistoryPoint {
  /** 0 is the first day with an answer, 1 is today. */
  time: number
  value: number
}

/**
 * Progress line of a course. Past follows real time and can go down. Future is evenly spaced.
 * An empty history is a course that has not started: the line only enters from the edge.
 */
export function progressTrace(
  history: readonly HistoryPoint[],
  remaining: readonly Exclude<SkillState, 'mastered'>[],
  total: number,
  width: number,
  height: number,
): ProgressTrace {
  const isNew = history.length < 2
  const today = isNew ? 26 : width / 2
  const x = (time: number) => 6 + (today - 6) * time
  const y = (count: number) => height - 32 - (count / total) * (height - 46)
  const points: Point[] = isNew ? [[today, y(history[0]?.value ?? 0)]] : history.map((h): Point => [x(h.time), y(h.value)])
  const now = points.length - 1
  const mastered = history.at(-1)?.value ?? 0
  const step = (width - 12 - today) / (remaining.length + 1)
  remaining.forEach((_, i) =>
    points.push([today + step * (i + 1), y(mastered + ((total - mastered) * (i + 1)) / (remaining.length + 1))]),
  )
  points.push([width - 12, y(total)])
  const curve = monotoneCurve(points)
  const fragileCount = remaining.filter((s) => s === 'fragile').length
  const first = at(points, 0)
  return {
    past: isNew ? `M-24 ${r1(first[1])}L${r1(first[0])} ${r1(first[1])}` : curve(0, now, `M-24 ${r1(first[1])}L6 ${r1(first[1])}`),
    fragile: Array.from({ length: fragileCount }, (_, i) => curve(now + i, now + i + 1)),
    unseen: curve(now + fragileCount, points.length - 1),
    masteredDots: points.slice(1, now).filter((p, i) => p[1] < at(points, i)[1]),
    unseenDots: points.slice(now + 1 + fragileCount, -1),
    here: at(points, now),
    goal: at(points, -1),
    isNew,
  }
}

export interface TenseTrace {
  start: Point
  end: Point
  line: string | null
  /** Vertical bar for something that is over. */
  stop: Point | null
  touchesStart: boolean
  touchesEnd: boolean
}

/** Time line of a sentence. The line leaves the verb and touches what the sentence talks about. */
export function tenseTrace(
  tense: Tense | null,
  verb: { left: number; right: number; y: number },
  width: number,
  y: number,
): TenseTrace {
  const [margin, edge] = [12, 44]
  const start: Point = [edge, y]
  const end: Point = [width - edge, y]
  const middle: Point = [edge + (width - 2 * edge) * 0.52, y]
  const side = tense === 'present' ? width - margin : margin
  const from: Point = [tense === 'present' ? verb.left : verb.right, verb.y]
  const to = tense === 'past' ? middle : end
  return {
    start,
    end,
    line: tense && roundedPath([from, [side, verb.y], [side, y], to], 18),
    stop: tense === 'past' ? middle : null,
    touchesStart: tense === 'perfect' || tense === 'past',
    touchesEnd: tense === 'perfect' || tense === 'present',
  }
}

export interface MoveTrace {
  /** Stops where the head begins. */
  line: string
  /** Closed triangle, to fill. */
  head: string
  start: Point
}

/** Length of the head of an arrow. */
const HEAD = 0.32

/** Squares are numbered from 0 (a8) to 63 (h1). The unit is one square. */
const centre = (square: number): Point => [(square % 8) + 0.5, Math.floor(square / 8) + 0.5]

/**
 * A knight follows its real L, on the side that crosses fewer pieces.
 * If the piece has not moved yet, the line starts at its edge instead of covering it.
 */
export function moveTrace(from: number, to: number, occupied: (square: number) => boolean): MoveTrace {
  const [a, b] = [centre(from), centre(to)]
  const isKnight = Math.abs((b[0] - a[0]) * (b[1] - a[1])) === 2
  const crossed = (corner: Point) =>
    [
      [(a[0] + corner[0]) / 2, (a[1] + corner[1]) / 2],
      corner,
      [(b[0] + corner[0]) / 2, (b[1] + corner[1]) / 2],
    ].filter(([x = 0, y = 0]) => x % 1 === 0.5 && y % 1 === 0.5 && occupied(Math.floor(y) * 8 + Math.floor(x))).length
  const corners: [Point, Point] = [[b[0], a[1]], [a[0], b[1]]]
  const corner = crossed(corners[0]) <= crossed(corners[1]) ? corners[0] : corners[1]
  const first = isKnight ? corner : b
  const gap = occupied(from) ? 0.4 / Math.hypot(first[0] - a[0], first[1] - a[1]) : 0
  const start: Point = [a[0] + (first[0] - a[0]) * gap, a[1] + (first[1] - a[1]) * gap]
  const last = isKnight ? corner : a
  const length = Math.hypot(b[0] - last[0], b[1] - last[1])
  const [ux, uy] = [(b[0] - last[0]) / length, (b[1] - last[1]) / length]
  const tip: Point = [b[0] - ux * 0.44, b[1] - uy * 0.44]
  const wing = (side: 1 | -1): Point => [tip[0] - ux * HEAD - uy * side * 0.19, tip[1] - uy * HEAD + ux * side * 0.19]
  /* A piece next to its target leaves little room: the line may be shorter than the head, never go back. */
  const room = isKnight ? Infinity : length - 0.44 - gap * length
  const back = Math.min(HEAD * 0.7, Math.max(0, room - 0.01))
  const neck: Point = [tip[0] - ux * back, tip[1] - uy * back]
  return {
    line: roundedPath(isKnight ? [start, corner, neck] : [start, neck], 0.22),
    head: `${roundedPath([wing(1), tip, wing(-1)], 0)}Z`,
    start,
  }
}
