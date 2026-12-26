/** Budget for one image at 60 Hz. The criterion stays the same on a 120 Hz phone. */
export const SLOT_MS = 1000 / 60
export const MIN_ON_TIME = 0.95
export const MAX_FREEZE_MS = 100
/** Below this, there is not enough movement to conclude. */
export const MIN_ACTIVE_MS = 4000

export interface Summary {
  activeMs: number
  /** Share of the images expected at 60 Hz that were shown, from 0 to 1. */
  onTime: number
  longestMs: number
  refreshHz: number
  /** 95th percentile of the delay between the finger event and our code. Null without drag. */
  inputDelayMs: number | null
  verdict: 'pass' | 'fail' | 'tooShort'
}

export function percentile(values: number[], p: number): number | null {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * p) - 1)] ?? null
}

/**
 * `intervals`: time between two consecutive images, only while something moves.
 * A perfect 60 Hz screen gives intervals slightly above and below 16.7 ms, so comparing
 * each one with 16.7 would fail half of them. We count the images that were skipped instead.
 */
export function summarize(intervals: number[], inputDelays: number[] = []): Summary {
  const activeMs = intervals.reduce((sum, dt) => sum + dt, 0)
  const missed = intervals.reduce((sum, dt) => sum + Math.max(0, Math.round(dt / SLOT_MS) - 1), 0)
  const onTime = activeMs ? Math.max(0, 1 - missed / (activeMs / SLOT_MS)) : 0
  const longestMs = intervals.reduce((max, dt) => Math.max(max, dt), 0)
  const median = percentile(intervals, 0.5)
  return {
    activeMs,
    onTime,
    longestMs,
    refreshHz: median ? Math.round(1000 / median) : 0,
    inputDelayMs: percentile(inputDelays, 0.95),
    verdict:
      activeMs < MIN_ACTIVE_MS
        ? 'tooShort'
        : onTime >= MIN_ON_TIME && longestMs <= MAX_FREEZE_MS
          ? 'pass'
          : 'fail',
  }
}
