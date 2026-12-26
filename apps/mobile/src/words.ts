import { dayNumber, type Rating, type Reason } from '@opentrame/progress'

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n > 1 ? many : one}`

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
      return `Vous l’avez travaillée ${whenWas(reason.lastDay, today)}. La revoir aide à la retenir.`
    case 'unfinished':
      return 'Vous avez commencé cette leçon sans la finir.'
    case 'nextLesson':
      return 'C’est la leçon suivante de cette notion.'
    case 'placed':
      return 'Votre test montre que cette notion est à travailler.'
    case 'fragile':
      return 'Vous avez fait une erreur sur cette notion aujourd’hui.'
    case 'start':
      return 'C’est votre point de départ.'
    case 'focus':
      return 'Vous avez choisi de travailler ce thème en premier.'
    case 'prepares':
      return `Cette notion prépare « ${titleOf(reason.skillId)} », que vous voulez travailler.`
    case 'next':
      return 'C’est la suite de votre parcours.'
    case 'practice':
      return `Rien à revoir avant ${whenIs(reason.due, today)}. Vous pouvez vous entraîner si vous le souhaitez.`
    case 'chosen':
      return 'Vous avez choisi cette leçon.'
  }
}
