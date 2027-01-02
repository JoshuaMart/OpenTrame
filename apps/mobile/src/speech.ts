import { Capacitor, registerPlugin } from '@capacitor/core'
import type { Speech } from '@libreanglais/ui'
import { useEffect, useMemo, useState } from 'react'
import { usable, voiceFor, type Voice } from './voices.ts'

interface Device {
  voices: (options: { lang: string }) => Promise<{ voices: Voice[] }>
  /** Ends with the sentence, or when it is stopped. Fails if there is no sound. */
  speak: (options: { text: string; voice: string }) => Promise<void>
  stop: () => Promise<void>
}

/** For development in a browser. */
const browser: Device = {
  voices: async () => {
    const all = () => speechSynthesis.getVoices()
    /* Chrome gives an empty list at first. */
    if (!all().length) await new Promise((done) => { speechSynthesis.addEventListener('voiceschanged', done, { once: true }); setTimeout(done, 1500) })
    return { voices: all().map((v) => ({ name: v.voiceURI, lang: v.lang, online: !v.localService, missing: false })) }
  },
  speak: ({ text, voice }) =>
    new Promise((done, fail) => {
      speechSynthesis.cancel()
      const said = new SpeechSynthesisUtterance(text)
      said.voice = speechSynthesis.getVoices().find((v) => v.voiceURI === voice) ?? null
      said.onend = () => done()
      said.onerror = (e) => (e.error === 'interrupted' || e.error === 'canceled' ? done() : fail(new Error(e.error)))
      speechSynthesis.speak(said)
    }),
  stop: async () => speechSynthesis.cancel(),
}

const device = Capacitor.isNativePlatform() ? registerPlugin<Device>('Speech') : 'speechSynthesis' in window ? browser : null

/** An engine that does not answer must not block a listening exercise. */
const PATIENCE_MS = 3000

/** The voices of the phone for a language. Null: no voice, so no button. Undefined while the phone looks for one. */
export function useSpeech(lang: string | undefined): Speech | null | undefined {
  const [voices, setVoices] = useState<Voice[] | null | undefined>(device && lang ? undefined : null)
  useEffect(() => {
    if (!device || !lang) return
    let current = true
    const none = () => current && setVoices((v) => v ?? null)
    const timer = setTimeout(none, PATIENCE_MS)
    const look = () => {
      if (document.visibilityState === 'hidden') return
      device.voices({ lang }).then(({ voices }) => {
        if (!current) return
        const found = usable(voices, lang)
        /* The same voices again: nothing changes, or the sentence on the screen would start over. */
        setVoices((before) => (before && before.map((v) => v.name).join() === found.map((v) => v.name).join() ? before : found.length ? found : null))
      }, (e: unknown) => {
        console.error(e)
        none()
      })
    }
    look()
    /* Someone may come back from the settings with a new voice. */
    document.addEventListener('visibilitychange', look)
    return () => {
      current = false
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', look)
    }
  }, [lang])
  return useMemo(
    () => (device && voices ? { say: (text, by) => device.speak({ text, voice: voiceFor(voices, by)!.name }), stop: () => void device.stop().catch(console.error) } : voices === undefined ? undefined : null),
    [voices],
  )
}
