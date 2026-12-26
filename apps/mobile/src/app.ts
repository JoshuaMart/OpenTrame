import {
  activityFor, addRating, courseProgress, dayOf, localIso, mergeBackup, nextActivity, readBackup, writeBackup,
  type Activity, type Attempt, type CourseContent, type Profile, type Rating, type Reason,
} from '@opentrame/progress'
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import courses from 'virtual:courses'
import { NEW_PROFILE, openStorage, type Storage } from './storage.ts'

export { courses }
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
  followed: CourseContent[]
  active: CourseContent | null
  /** What is being done now. */
  session: Session | null
  problem: string | null
  record: (a: Omit<Attempt, 'id' | 'at'>) => void
  show: (courseId: string) => void
  follow: (courseId: string, start?: string) => void
  stop: (courseId: string) => void
  begin: (content: CourseContent, activity: Activity) => void
  next: (content: CourseContent) => Activity | null
  choose: (content: CourseContent, skillId: string) => Activity | null
  /** Themes found hard. Also follows the course. */
  setFocus: (courseId: string, themes: string[]) => void
  rate: (rating: Omit<Rating, 'id' | 'at'>) => void
  unrate: (id: string) => void
  backup: () => string
  /** Number of answers added, or null if the file cannot be used. */
  restore: (text: string) => Promise<number | null>
}
export interface Session {
  id: number
  content: CourseContent
  activity: Activity
}

export function useApp(): AppState | { loading: true; problem: string | null } {
  const day = useToday()
  const [storage, setStorage] = useState<Storage | null>(null)
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [profile, setProfile] = useState<Profile>(NEW_PROFILE)
  const [session, setSession] = useState<Session | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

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
  /* A course removed from the app stays in the profile, but is not shown. */
  const followed = profile.followed.flatMap((id) => contentOf(id) ?? [])
  const active = followed.find((c) => c.course.id === profile.active) ?? followed[0] ?? null

  return {
    day, attempts, profile, followed, active, session, problem, record,
    show: (id) => change({ ...profile, active: id }),
    follow: (id, start) =>
      change({
        ...profile,
        followed: profile.followed.includes(id) ? profile.followed : [...profile.followed, id],
        active: id,
        starts: start ? { ...profile.starts, [id]: start } : profile.starts,
      }),
    stop: (id) => {
      const rest = profile.followed.filter((f) => f !== id)
      change({ ...profile, followed: rest, active: profile.active === id ? (rest[0] ?? null) : profile.active })
    },
    begin: (content, activity) => {
      setSession((s) => ({ id: (s?.id ?? 0) + 1, content, activity }))
      go('do')
    },
    next: (content) => nextActivity(content, attempts, day, profile.starts[content.course.id], profile.focus[content.course.id]),
    choose: (content, skillId) => {
      const seen = courseProgress(content, attempts).get(skillId)
      const reason: Reason = seen?.lastDay ? { kind: 'due', lastDay: seen.lastDay } : { kind: 'start' }
      return activityFor(content, attempts, skillId, reason)
    },
    setFocus: (id, themes) =>
      change({
        ...profile,
        followed: profile.followed.includes(id) ? profile.followed : [...profile.followed, id],
        active: id,
        focus: { ...profile.focus, [id]: themes },
      }),
    rate: (r) => change({ ...profile, ratings: addRating(profile.ratings, { ...r, id: crypto.randomUUID(), at: localIso(new Date()) }) }),
    unrate: (id) => change({ ...profile, ratings: profile.ratings.filter((r) => r.id !== id) }),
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
  }
}
