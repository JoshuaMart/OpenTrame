import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { progressTrace, tenseTrace, type HistoryPoint, type Tense } from '@opentrame/trace'

function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current!
    const observer = new ResizeObserver(() => setWidth(el.clientWidth))
    observer.observe(el)
    setWidth(el.clientWidth)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

/** Beyond this, the rings touch each other and say nothing. */
const MAX_RINGS = 15

/** Progress line of a course. The sentence for screen readers is given by the parent. */
export function ProgressLine({ history, remaining, total, from, goal, height = 170 }: {
  history: HistoryPoint[]
  remaining: ('fragile' | 'unseen')[]
  total: number
  /** Label of the first day. */
  from: string | null
  goal: string | null
  height?: number
}) {
  const [ref, width] = useWidth()
  const t = width > 0 ? progressTrace(history, remaining, total, width, height) : null
  return (
    <div ref={ref} aria-hidden="true">
      {goal && <p className="goal-name">{goal}</p>}
      {t && (
        <svg className="trace" width={width} height={height}>
          <path className="thin" d={t.unseen} />
          {t.fragile.map((d) => (
            <path key={d} className="dash" pathLength={1} d={d} />
          ))}
          <path className="full drawn" pathLength={1} d={t.past} />
          {t.masteredDots.map(([x, y]) => (
            <circle key={x} className="dot" cx={x} cy={y} r="3.5" />
          ))}
          {t.unseenDots.length <= MAX_RINGS && t.unseenDots.map(([x, y]) => (
            <circle key={x} className="ring" cx={x} cy={y} r="5" />
          ))}
          <circle className="node" cx={t.here[0]} cy={t.here[1]} r="10" />
          <circle className="goal" cx={t.goal[0]} cy={t.goal[1]} r="9" />
          {!t.isNew && from && <text x="6" y={height - 4}>{from}</text>}
          <text x={t.isNew ? 0 : t.here[0]} y={height - 4} textAnchor={t.isNew ? 'start' : 'middle'}>aujourd’hui</text>
        </svg>
      )}
    </div>
  )
}

/** One line for a course: the lengths follow the number of skills. */
export function MiniLine({ mastered, fragile, total }: { mastered: number; fragile: number; total: number }) {
  const unit = 72 / total
  const a = 6 + unit * mastered
  const b = a + unit * fragile
  return (
    <svg className="trace mini" viewBox="0 0 84 16" width="84" height="16" aria-hidden="true">
      {b < 78 && <path className="thin" d={`M${b} 8H78`} />}
      {b > a && <path className="dots" d={`M${a + 6} 8H${b}`} />}
      {a > 6 ? <path d={`M6 8H${a}`} /> : <circle className="ring" cx="6" cy="8" r="4" />}
    </svg>
  )
}

const SHAPES = {
  mastered: <path d="M6 8H28" />,
  fragile: <path d="M5 8h2M16 8h2M27 8h2" />,
  unseen: (
    <>
      <path className="thin" d="M2 8H32" />
      <circle className="ring" cx="17" cy="8" r="5" />
    </>
  ),
}
export const STATE_NAMES = { mastered: 'acquis', fragile: 'à confirmer', unseen: 'à voir' } as const

export const StateMark = ({ state }: { state: keyof typeof SHAPES }) => (
  <svg className="trace mark" width="34" height="16" viewBox="0 0 34 16" aria-hidden="true">
    {SHAPES[state]}
  </svg>
)

const MEANING: Record<Tense, string> = {
  perfect: 'toujours vrai',
  past: 'fini',
  present: 'maintenant seulement',
}
const DESCRIPTION: Record<Tense, string> = {
  perfect: 'La ligne va du début jusqu’à aujourd’hui',
  past: 'La ligne part du début et s’arrête avant aujourd’hui',
  present: 'La ligne ne touche qu’aujourd’hui',
}

/** The sentence with its gap, and its time line if it has one. The line starts from the gap, wherever the text wraps. */
/** No space before a full stop or a comma. */
const joint = (after: string) => (/^[.,!?]/.test(after) ? '' : ' ')
export const fullSentence = (before: string, answer: string, after: string) => `${before} ${answer}${joint(after)}${after}`.trim()

export function GapSentence({ before, answer, after, widest, wrong = false, tense = null, start = null, lang, children }: {
  before: string
  answer: string | null
  after: string
  /** The longest answer. The gap has its width from the start: the sentence does not move once it is filled. */
  widest: string
  wrong?: boolean
  tense?: Tense | null
  /** Label of the beginning of the time line. Null: no time line. */
  start?: string | null
  lang?: string | undefined
  children?: ReactNode
}) {
  const zone = useRef<HTMLDivElement>(null)
  const gap = useRef<HTMLSpanElement>(null)
  const space = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<{ width: number; left: number; right: number; verbY: number; lineY: number } | null>(null)

  useLayoutEffect(() => {
    const measure = () => {
      if (!space.current) return
      const z = zone.current!.getBoundingClientRect()
      const g = gap.current!.getBoundingClientRect()
      const s = space.current.getBoundingClientRect()
      setBox((old) => {
        const next = {
          width: z.width,
          left: g.left - z.left,
          right: g.right - z.left,
          verbY: g.bottom - z.top + 2,
          lineY: s.top - z.top + s.height / 2,
        }
        return old && Object.entries(next).every(([k, v]) => old[k as keyof typeof next] === v) ? old : next
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(zone.current!)
    let mounted = true
    void document.fonts.ready.then(() => mounted && measure())
    return () => {
      mounted = false
      observer.disconnect()
    }
  }, [answer, before, after])

  const t = box && tenseTrace(tense, { left: box.left, right: box.right, y: box.verbY }, box.width, box.lineY)
  return (
    <div className="zone" ref={zone}>
      <p className="sentence" lang={lang}>
        {before}{' '}
        <span className={`gap${answer === null && start === null ? ' empty' : ''}`} ref={gap}>
          <span className="widest" aria-hidden="true">{widest}</span>
          {answer === null ? <span className="hidden" lang="fr">(mot à trouver)</span> : wrong ? <s>{answer}</s> : answer}
          {answer === null && '\u00a0'}
        </span>
        {joint(after)}
        {after}
      </p>
      {children}
      {start !== null && <div className="time-space" ref={space} />}
      {start !== null && t && box && (
        <svg
          className="trace over"
          role="img"
          aria-label={tense ? DESCRIPTION[tense] : 'Frise du temps, du début à aujourd’hui'}
        >
          <path className="thin" d={`M${t.start[0]} ${t.start[1]}H${t.end[0]}`} />
          {t.line ? (
            <path key={t.line} className="full drawn" pathLength={1} d={t.line} />
          ) : (
            <path className="base" d={`M${box.left} ${box.verbY}H${box.right}`} />
          )}
          <circle className={t.touchesStart ? 'node' : 'ring'} cx={t.start[0]} cy={t.start[1]} r={t.touchesStart ? 8 : 6} />
          <circle className={t.touchesEnd ? 'node' : 'ring'} cx={t.end[0]} cy={t.end[1]} r={t.touchesEnd ? 8 : 6} />
          {t.stop && <path className="late" d={`M${t.stop[0]} ${t.stop[1] - 14}V${t.stop[1] + 14}`} />}
          <text x={t.start[0] - 8} y={t.start[1] - 18}>{start}</text>
          <text x={t.end[0] + 8} y={t.end[1] - 18} textAnchor="end">aujourd’hui</text>
          {tense && (
            <text
              className="strong late"
              x={tense === 'present' ? t.end[0] + 8 : tense === 'past' ? t.stop![0] : box.width / 2}
              y={t.start[1] + 16}
              dy="1em"
              textAnchor={tense === 'present' ? 'end' : 'middle'}
            >
              {MEANING[tense]}
            </text>
          )}
        </svg>
      )}
    </div>
  )
}
