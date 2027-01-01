import type { Attempt } from './attempt.ts'

/** Computed once for each course. What it returns is shared: read it, never change it. */
export function perContent<C extends object, T>(compute: (content: C) => T): (content: C) => T {
  const known = new WeakMap<C, { value: T }>()
  return (content) => {
    let found = known.get(content)
    if (!found) known.set(content, (found = { value: compute(content) }))
    return found.value
  }
}

/**
 * Computed once for the same list of answers: one screen, or one session, reads the same state dozens of times.
 * A new answer makes a new list, so nothing has to be cleared. A list that grew in place is read again.
 */
export function perAnswers<C extends object, T>(compute: (content: C, attempts: readonly Attempt[]) => T): (content: C, attempts: readonly Attempt[]) => T {
  const known = perContent<C, WeakMap<readonly Attempt[], { size: number; value: T }>>(() => new WeakMap())
  return (content, attempts) => {
    const own = known(content)
    let found = own.get(attempts)
    if (found?.size !== attempts.length) own.set(attempts, (found = { size: attempts.length, value: compute(content, attempts) }))
    return found.value
  }
}
