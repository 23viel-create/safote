import { normalizeArabic, wordForms } from './seed/wordForms'

const TOKEN_PATTERN = /\d+(?:[.,]\d+)+|[\p{L}\p{M}\p{N}\u0640]+/gu

export const tokenizeArabic = (text: string): string[] => text.match(TOKEN_PATTERN) ?? []

/** Short words written together with the next one, longest first. */
const PREFIXES = ['وبال', 'وال', 'بال', 'عال', 'فال', 'لل', 'ال', 'و', 'ف', 'ب', 'ل', 'ع']

/**
 * Dictionary form of a word. Words the pack knows come from its table, because colloquial
 * Arabic changes inside the word. For others only attached short words are taken off, and only
 * when that leads to a word of the table; a guess would count unknown words as known.
 */
export function lemmatizeArabic(token: string): string {
  const word = normalizeArabic(token)
  const known = wordForms.get(word)
  if (known) return known.lemma
  for (const prefix of PREFIXES) {
    if (!word.startsWith(prefix)) continue
    const rest = wordForms.get(word.slice(prefix.length))
    if (rest) return rest.lemma
  }
  return word
}
