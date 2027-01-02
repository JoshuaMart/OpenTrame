import {
  dayOf, isTest, localIso, mergeBackup, nextSession, readBackup, writeBackup,
  type Activity, type Attempt, type Choices, type CourseContent, type Profile,
} from '@libreanglais/progress'
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import courses from 'virtual:courses'
import { secret } from './secret.ts'
import { NEW_PROFILE, openStorage, type Storage } from './storage.ts'
import { useUpdate, type Update } from './update.ts'

/** The only course. What is saved still names its course: answers to one that was removed stay apart. */
export const COURSE = courses[0]!
export const contentOf = (id: string) => courses.find((c) => c.course.id === id)

/* The address keeps the screen, so the back button of Android works. */
export const go = (route: string) => {
  location.hash = route
}
export const useRoute = () =>
  useSyncExternalStore(
    (notify) => {
      addEventListener('hashchange', notify)
      return () => removeEventListener('hashchange', notify)
    },
    () => location.hash.slice(1),
  )

export const today = () => dayOf(localIso(new Date()))

/** The day changes while the app sleeps in the background. */
function useToday() {
  const [day, setDay] = useState(today)
  useEffect(() => {
    const update = () => setDay(today())
    document.addEventListener('visibilitychange', update)
    const timer = setInterval(update, 60_000)
    return () => {
      document.removeEventListener('visibilitychange', update)
      clearInterval(timer)
    }
  }, [])
  return day
}

export interface AppState {
  day: string
  attempts: Attempt[]
  profile: Profile
  /** Null until the learner has started. */
  active: CourseContent | null
  /** What is being done now. */
  session: Session | null
  problem: string | null
  /** Key of the learner for the correction of pronunciation. Null: it is off. */
  voiceKey: string | null
  setVoiceKey: (key: string | null) => Promise<void>
  /** Not now: it is not offered again in a lesson. */
  declineCoach: () => void
  record: (a: Omit<Attempt, 'id' | 'at'>) => void
  /** `chapter` is a skill of the chapter to do now. */
  follow: (courseId: string, choices?: Pick<Choices, 'start' | 'chapter'>) => void
  begin: (content: CourseContent, parts: Activity[]) => void
  /** The next session. `choices` replace the saved ones, for a choice that was just made. */
  next: (content: CourseContent, choices?: Choices) => Activity[]
  /** Themes found hard. Also follows the course. */
  setFocus: (courseId: string, themes: string[]) => void
  setSounds: (on: boolean) => void
  /** A new version of the app. Null where a store takes care of it. */
  update: Update | null
  setUpdates: (on: boolean) => void
  backup: () => string
  /** Number of answers added, or null if the file cannot be used. */
  restore: (text: string) => Promise<number | null>
  /** Erases every answer, choice and key on this device. */
  reset: () => Promise<void>
}
export interface Session {
  id: number
  content: CourseContent
  /** Reviews, then a lesson. */
  parts: Activity[]
  /** Screen to go back to. */
  from: string
}

export function useApp(): AppState | { loading: true; problem: string | null } {
  const day = useToday()
  const [storage, setStorage] = useState<Storage | null>(null)
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [profile, setProfile] = useState<Profile>(NEW_PROFILE)
  const [session, setSession] = useState<Session | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [voiceKey, setKey] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      try {
        const opened = await openStorage()
        const saved = await opened.load()
        setAttempts(saved.attempts)
        setProfile(saved.profile)
        setStorage(opened)
      } catch (e) {
        /* Never start empty after a failure: it would look like lost progress. */
        console.error(e)
        setProblem('Votre progression n’a pas pu être lue. Fermez l’application, puis rouvrez-la.')
      }
    })()
  }, [])

  /* Apart from the progress: without its key, the app still opens. */
  useEffect(() => void secret.get().then(({ value }) => setKey(value), (e: unknown) => console.error(e)), [])

  /* Not before the choices are read: the learner may have turned it off. */
  const update = useUpdate(storage !== null && profile.updates, day)

  const save = useCallback((work: Promise<void>) => {
    work.catch((e: unknown) => {
      console.error(e)
      setProblem('Votre dernière action n’a pas pu être enregistrée. Vérifiez l’espace libre du téléphone.')
    })
  }, [])

  const record = useCallback(
    (a: Omit<Attempt, 'id' | 'at'>) => {
      const attempt: Attempt = { ...a, id: crypto.randomUUID(), at: localIso(new Date()) }
      setAttempts((all) => [...all, attempt])
      if (storage) save(storage.addAttempts([attempt]))
    },
    [storage, save],
  )

  if (!storage) return { loading: true, problem }

  const change = (next: Profile) => {
    setProfile(next)
    save(storage.saveProfile(next))
  }
  /* Until the 0.3.0, a course could be paused: its answers are enough to go on. A test alone is not, the start is still to be chosen. */
  const { id } = COURSE.course
  const active = profile.followed.includes(id) || attempts.some((a) => a.courseId === id && !isTest(a)) ? COURSE : null

  return {
    day, attempts, profile, active, session, problem, record, voiceKey, update,
    setVoiceKey: async (value) => {
      await (value ? secret.set({ value }) : secret.clear())
      setKey(value)
      change({ ...profile, coachOffered: true })
    },
    declineCoach: () => change({ ...profile, coachOffered: true }),
    follow: (id, { start, chapter } = {}) =>
      change({
        ...profile,
        followed: profile.followed.includes(id) ? profile.followed : [...profile.followed, id],
        active: id,
        starts: start ? { ...profile.starts, [id]: start } : profile.starts,
        chapter: chapter ? { ...profile.chapter, [id]: chapter } : profile.chapter,
      }),
    begin: (content, parts) => {
      const route = location.hash.slice(1)
      setSession((s) => ({ id: (s?.id ?? 0) + 1, content, parts, from: route === 'do' ? (s?.from ?? '') : /^(chapter|theme)\/|^(practice|progress)$/.test(route) ? route : route.startsWith('talk/') ? route.replace('talk', 'chapter') : '' }))
      go('do')
    },
    next: (content, choices) => {
      const { id } = content.course
      return nextSession(content, attempts, day, choices ?? { start: profile.starts[id], focus: profile.focus[id], chapter: profile.chapter[id] })
    },
    setFocus: (id, themes) =>
      change({
        ...profile,
        followed: profile.followed.includes(id) ? profile.followed : [...profile.followed, id],
        active: id,
        focus: { ...profile.focus, [id]: themes },
        /* The last choice wins: these themes now come before the chapter chosen earlier. */
        chapter: themes.length ? Object.fromEntries(Object.entries(profile.chapter).filter(([course]) => course !== id)) : profile.chapter,
      }),
    setSounds: (sounds) => change({ ...profile, sounds }),
    setUpdates: (updates) => change({ ...profile, updates }),
    backup: () => writeBackup(attempts, profile),
    restore: async (text) => {
      const file = readBackup(text)
      if (!file) return null
      const merged = mergeBackup({ attempts, profile }, file)
      await storage.addAttempts(merged.added)
      await storage.saveProfile(merged.profile)
      setAttempts([...attempts, ...merged.added])
      setProfile(merged.profile)
      return merged.added.length
    },
    reset: async () => {
      await secret.clear()
      setKey(null)
      await storage.reset()
      setSession(null)
      setAttempts([])
      setProfile(NEW_PROFILE)
    },
  }
}
