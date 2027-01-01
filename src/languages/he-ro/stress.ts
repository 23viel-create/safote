import { ACUTE, lettersOf, printed, rolesOf, syllableLengths } from './syllables'
import { stressTable } from './stressTable'

/**
 * Where the stress falls. Print never shows it. By default it is the last syllable of a word that
 * ends in a consonant and the one before it otherwise. `stressTable.ts` has the other words, with
 * an acute on the vowel, and `the` at the end of a word never moves the stress.
 */

const marks = new Map(stressTable.trim().split(/\s+/).map((word) => [printed(word), word]))

const isMarked = (word: string) => word.normalize('NFD').includes(ACUTE)

/** `scaunul`, `scaunului`, `scaunele`, `scaunelor`, `camera`: the stress of `scaun`, `scaune`, `cameră`. */
const ENDINGS: readonly (readonly [RegExp, string])[] = [
  [/urile$/, 'uri'], [/urilor$/, 'uri'], [/uri$/, ''], [/ului$/, ''], [/ul$/, ''], [/ul$/, 'u'], [/le$/, ''], [/lor$/, ''],
  [/ilor$/, 'i'], [/ei$/, 'e'], [/ei$/, 'ă'], [/ii$/, 'i'], [/a$/, 'ă'], [/a$/, ''],
]

/** Endings that are added to a whole word, and that word. */
const TRANSPARENT: readonly (readonly [RegExp, string])[] = [
  [/(?<=[^aăâeiîou])(?:ul|ului|uri|urile|urilor)$/, ''],
  [/(?<=[aăâeiîou])(?:le|lor)$/, ''],
  [/(?<=[^aăâeiîou])ei$/, 'e'],
]

const stressIn = (word: string): number => lettersOf(word).findIndex(({ isStressed }) => isStressed)

function defaultPlace(word: string): number {
  const roles = rolesOf(word)
  const nuclei = roles.flatMap((role, i) => (role === 'vowel' ? [i] : []))
  const endsOpen = roles.at(-1) === 'vowel' || /[^aăâeiîou]ii$/.test(word)
  return nuclei.at(endsOpen ? -2 : -1) ?? nuclei[0] ?? -1
}

/** Index of the stressed letter. */
export function stressedLetter(word: string): number {
  if (isMarked(word)) return stressIn(word)
  const plain = word.toLowerCase().normalize('NFC')
  const marked = marks.get(plain)
  if (marked) return stressIn(marked)
  for (const [ending, stem] of ENDINGS) {
    if (!ending.test(plain)) continue
    const known = marks.get(plain.replace(ending, stem))
    if (known) return stressIn(known)
  }
  // `-ul`, `-uri`, `-le` and the like also follow the default of what is before them.
  for (const [ending, stem] of TRANSPARENT) {
    const before = plain.replace(ending, stem)
    if (before !== plain && /[aăâeiîou]/.test(before)) return defaultPlace(before)
  }
  return defaultPlace(plain)
}

/** The word with its acute. A word of one syllable stays as it is. Keeps capitals. */
export function stressed(word: string): string {
  if (isMarked(word)) return word
  if (rolesOf(word).filter((role) => role === 'vowel').length < 2) {
    // A rising pair at the end, as in `cafea`, still counts as one vowel, so this is one syllable.
    return word
  }
  const at = stressedLetter(word)
  return [...word.normalize('NFC')].map((letter, i) => (i === at ? `${letter}${ACUTE}`.normalize('NFC') : letter)).join('')
}

/** The syllables as they are printed. */
export function printedSyllables(word: string): string[] {
  const letters = [...printed(word)]
  let at = 0
  return syllableLengths(stressed(word)).map((length) => letters.slice(at, (at += length)).join(''))
}

/** Which syllable is stressed. */
export function stressedSyllable(word: string): number {
  const at = stressedLetter(word)
  let end = 0
  return Math.max(0, syllableLengths(stressed(word)).findIndex((length) => at < (end += length)))
}

/** A text for the listening layer, with the stress of every word. */
export const markStress = (text: string) => text.replace(/[\p{L}\p{M}]+/gu, (word) => stressed(word))
