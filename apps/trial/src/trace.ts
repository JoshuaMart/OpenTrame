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
}

/** Progress line of a course. Past follows real time, future is evenly spaced. */
export function progressTrace(
  masteredAt: readonly number[],
  lastMonth: number,
  remaining: readonly Exclude<SkillState, 'mastered'>[],
  width: number,
  height: number,
): ProgressTrace {
  const total = masteredAt.length + remaining.length
  const today = width / 2
  const x = (month: number) => 6 + ((today - 6) * month) / lastMonth
  const y = (count: number) => height - 32 - (count / total) * (height - 70)
  const points: Point[] = [[x(0), y(0)], ...masteredAt.map((m, i): Point => [x(m), y(i + 1)])]
  const now = points.length - 1
  const step = (width - 12 - today) / (remaining.length + 1)
  remaining.forEach((_, i) =>
    points.push([today + step * (i + 1), y(masteredAt.length + (remaining.length * (i + 1)) / (remaining.length + 1))]),
  )
  points.push([width - 12, y(total)])
  const curve = monotoneCurve(points)
  const fragileCount = remaining.filter((s) => s === 'fragile').length
  return {
    past: curve(0, now, `M-24 ${r1(y(0))}L6 ${r1(y(0))}`),
    fragile: Array.from({ length: fragileCount }, (_, i) => curve(now + i, now + i + 1)),
    unseen: curve(now + fragileCount, points.length - 1),
    masteredDots: points.slice(1, now),
    unseenDots: points.slice(now + 1 + fragileCount, -1),
    here: at(points, now),
    goal: at(points, -1),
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
