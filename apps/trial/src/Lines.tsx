import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { progressTrace, tenseTrace, type Tense } from './trace.ts'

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

const MASTERED_AT = [1, 2, 3, 4, 4.4, 5]
const REMAINING = ['fragile', 'fragile', 'fragile', 'unseen', 'unseen', 'unseen'] as const
const HEIGHT = 210

/** Progress line of the English course, as in mockup D. Made-up data. */
export function ProgressLine() {
  const [ref, width] = useWidth()
  const t = width > 0 ? progressTrace(MASTERED_AT, 5, REMAINING, width, HEIGHT) : null
  return (
    <div ref={ref} role="img" aria-label="Anglais : 6 acquises, 3 fragiles, 3 à voir">
      {t && (
        <svg className="trace" width={width} height={HEIGHT} aria-hidden="true">
          <path className="thin" d={t.unseen} />
          {t.fragile.map((d) => (
            <path key={d} className="dash" pathLength={1} d={d} />
          ))}
          <path className="full drawn" pathLength={1} d={t.past} />
          {t.masteredDots.map(([x, y]) => (
            <circle key={x} className="dot" cx={x} cy={y} r="3.5" />
          ))}
          {t.unseenDots.map(([x, y]) => (
            <circle key={x} className="ring" cx={x} cy={y} r="5" />
          ))}
          <circle className="node" cx={t.here[0]} cy={t.here[1]} r="10" />
          <circle className="goal" cx={t.goal[0]} cy={t.goal[1]} r="9" />
          <text x="6" y={HEIGHT - 4}>juil.</text>
          <text x={t.here[0]} y={HEIGHT - 4} textAnchor="middle">aujourd’hui</text>
          <text className="strong" x={width - 2} y={t.goal[1] - 18} textAnchor="end">B2</text>
        </svg>
      )}
    </div>
  )
}

const MEANING: Record<Tense, string> = {
  perfect: 'toujours vrai',
  past: 'fini',
  present: 'maintenant seulement',
}
const DESCRIPTION: Record<Tense, string> = {
  perfect: 'La ligne va de 2019 jusqu’à aujourd’hui',
  past: 'La ligne part de 2019 et s’arrête avant aujourd’hui',
  present: 'La ligne ne touche qu’aujourd’hui',
}

/** The sentence and its time line. The line starts from the gap, wherever the text wraps. */
export function TenseLine({ before, answer, after, wrong, tense, start, children }: {
  before: string
  answer: string | null
  after: string
  wrong?: boolean
  tense: Tense | null
  start: string
  children?: ReactNode
}) {
  const zone = useRef<HTMLDivElement>(null)
  const gap = useRef<HTMLSpanElement>(null)
  const space = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<{ width: number; left: number; right: number; verbY: number; lineY: number } | null>(null)

  useLayoutEffect(() => {
    const measure = () => {
      const z = zone.current!.getBoundingClientRect()
      const g = gap.current!.getBoundingClientRect()
      const s = space.current!.getBoundingClientRect()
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
      <p className="sentence" lang="en">
        {before}{' '}
        <span className="gap" ref={gap}>
          {answer === null ? <span className="hidden" lang="fr">(mot à trouver)</span> : wrong ? <s>{answer}</s> : answer}
          {answer === null && '\u00a0'}
        </span>{' '}
        {after}
      </p>
      {children}
      <div className="time-space" ref={space} />
      {t && box && (
        <svg
          className="trace over"
          role="img"
          aria-label={tense ? DESCRIPTION[tense] : 'Frise du temps, de 2019 à aujourd’hui'}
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
