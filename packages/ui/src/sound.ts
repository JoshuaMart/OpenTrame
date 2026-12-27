import { createContext } from 'react'

export type Result = 'right' | 'wrong'

/** Plays the sound of a result, given by the app. Null: no sound. */
export const SoundContext = createContext<((result: Result) => void) | null>(null)
