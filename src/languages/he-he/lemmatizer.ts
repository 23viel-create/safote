import { plain } from './niqqud'
import { isFamiliar } from './seed/familiarWords'

/** Letters with a geresh or gershayim inside, and amounts or times as one word. A maqaf divides. */
const TOKEN_PATTERN = /\d+(?:[.,:]\d+)+|\d+|[א-ת]+(?:[׳״'"][א-ת]+)*׳?/g

export const tokenizeHebrew = (text: string): string[] => plain(text).match(TOKEN_PATTERN) ?? []

export const normalizeHebrew = (token: string): string =>
  plain(token).replace(/'/g, '׳').replace(/"/g, '״')

/** Written together with the next word: and, the, in, to, from, that, as. */
const PREFIXES = /^[והבלכמש]/
const MAX_PREFIXES = 3

/**
 * Whoever learns here knows Hebrew, so a word is met in whichever form it stands. Only the small
 * words before it are taken off, as long as what is left is a word of the list.
 */
export function lemmatizeHebrew(token: string): string {
  const word = normalizeHebrew(token)
  let rest = word
  for (let i = 0; i <= MAX_PREFIXES; i++) {
    if (isFamiliar(rest)) return rest
    if (!PREFIXES.test(rest)) break
    rest = rest.slice(1)
  }
  return word
}
