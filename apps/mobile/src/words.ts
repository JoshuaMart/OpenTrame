import type { SkillState } from '@opentrame/progress'
import { dayNumber, type Rating, type Reason } from '@opentrame/progress'
import type { Level } from '@opentrame/schema'

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n > 1 ? many : one}`

/** Everyday words next to the letters, for those who never met them. */
export const LEVEL_NAMES: Record<Level, string> = { A1: 'Débutant', A2: 'Élémentaire', B1: 'Intermédiaire', B2: 'Intermédiaire avancé' }

export const SITES: Record<Rating['site'], string> = { 'chess.com': 'Chess.com', lichess: 'Lichess', federation: 'FFE ou FIDE', other: 'Autre site' }
export const SPEEDS: Record<Rating['speed'], string> = { rapid: 'Rapide', blitz: 'Blitz', bullet: 'Bullet', classical: 'Lente' }
export const sourceOf = (r: Rating) => `${SITES[r.site]}, ${SPEEDS[r.speed].toLowerCase()}`

const dateOf = (day: string) => new Date(`${day}T12:00:00`)
export const shortDate = (day: string) => dateOf(day).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })

export function whenIs(day: string, today: string): string {
  const days = dayNumber(day) - dayNumber(today)
  if (days <= 0) return 'aujourd’hui'
  if (days === 1) return 'demain'
  return days < 7 ? `dans ${days} jours` : `le ${dateOf(day).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`
}

function whenWas(day: string, today: string): string {
  const days = dayNumber(today) - dayNumber(day)
  if (days <= 0) return 'aujourd’hui'
  return days === 1 ? 'hier' : `il y a ${days} jours`
}

/** Why this exercise. The sentence only says what the calculation really used. */
export function explain(reason: Reason, today: string, titleOf: (skillId: string) => string): string {
  switch (reason.kind) {
    case 'due':
      return `La dernière fois, c’était ${whenWas(reason.lastDay, today)}.`
    case 'unfinished':
      return 'Vous l’aviez commencée, il reste à la finir.'
    case 'nextLesson':
      return 'C’est la suite de la leçon précédente.'
    case 'placed':
      return 'Le test a montré que c’était à travailler.'
    case 'fragile':
      return 'Vous avez fait une erreur là-dessus aujourd’hui.'
    case 'start':
      return 'C’est votre point de départ.'
    case 'focus':
      return 'C’est un thème que vous avez mis en priorité.'
    case 'prepares':
      return `Vous en aurez besoin pour « ${titleOf(reason.skillId)} ».`
    case 'next':
      return 'C’est la leçon suivante.'
    case 'practice':
      return `Vous n’avez rien à revoir avant ${whenIs(reason.due, today)}, mais vous pouvez vous entraîner.`
    case 'checkpoint':
      return reason.stage ? 'Des questions prises un peu partout dans ce que vous avez appris.' : 'Quelques questions mélangées, pour vérifier ce qui reste.'
    case 'training':
      return 'Vous avez choisi cet entraînement.'
    case 'chosen':
      return 'Vous avez choisi cette leçon.'
  }
}

/** What the learner reads. A fragile skill is « à confirmer » unless the last answer was wrong. */
export type Held = 'mastered' | 'confirm' | 'again' | 'unseen'
export const HELD: Record<Held, string> = { mastered: 'acquis', confirm: 'à confirmer', again: 'à retravailler', unseen: 'pas encore vu' }
export const heldOf = ({ state, missed }: { state: SkillState; missed: boolean }): Held => (state !== 'fragile' ? state : missed ? 'again' : 'confirm')
