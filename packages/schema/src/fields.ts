import { z } from 'zod'

z.config(z.locales.fr())

/* Files are read with every value as text (see parse.ts), so numbers and booleans are converted here. */
export const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'un identifiant contient des minuscules, des chiffres et des tirets simples')
export const text = z.string().trim().min(1, 'ce texte est vide')
export const flag = z.enum(['true', 'false'], 'écrire true ou false').transform((v) => v === 'true')
export const integer = z.string().regex(/^\d+$/, 'écrire un nombre entier').transform(Number)
export const version = z.literal('1', 'la version du format est 1').transform(() => 1 as const)
