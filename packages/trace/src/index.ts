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

