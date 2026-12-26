import { summarize, type Summary } from './measure.ts'

/** A tap or a drop is followed by rendering work: keep measuring for a short while. */
const TAIL_MS = 500

/** Records the time between images, only while something moves. */
export class Recorder {
  private intervals: number[] = []
  private delays: number[] = []
  private last: number | null = null
  private activeUntil = 0
  private holding = false
  private wasActive = false
  private raf = 0

  start() {
    this.raf = requestAnimationFrame(this.frame)
  }

  /** Something moves until further notice (drag, animation). */
  hold() {
    this.holding = true
  }

  release() {
    this.holding = false
    this.pulse()
  }

  /** A single action, such as a tap. */
  pulse() {
    this.activeUntil = performance.now() + TAIL_MS
  }

  inputDelay(ms: number) {
    this.delays.push(ms)
  }

  stop(): Summary {
    cancelAnimationFrame(this.raf)
    return summarize(this.intervals, this.delays)
  }

  private frame = () => {
    /* Not the argument of requestAnimationFrame: it is the planned time of the image, and hides late ones. */
    const now = performance.now()
    const active = this.holding || now < this.activeUntil
    /* Checking both ends keeps a freeze caused by the very first touch or by the drop. */
    if (this.last !== null && (active || this.wasActive)) this.intervals.push(now - this.last)
    this.last = now
    this.wasActive = active
    this.raf = requestAnimationFrame(this.frame)
  }
}
