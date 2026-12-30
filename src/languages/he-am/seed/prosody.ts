import { printed, geminatesIn } from './wordForms'

/**
 * Amharic hardly stresses a syllable. What a listener needs is the length of the long
 * consonants, so those are what a learner is shown to lean on when repeating a line.
 */
export const markBeats = (text: string): string => {
  const long = new Set(geminatesIn(text))
  return [...printed(text)].map((char, i) => (long.has(i) ? `*${char}*` : char)).join('')
}
