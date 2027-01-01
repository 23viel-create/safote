import { wordForm } from './seed/wordForms'

/** Amounts such as `1.500,50` and times such as `19:45` are one word. `n-am` is two, and so is `văzut-o`. */
const TOKEN_PATTERN = /\d+(?:[.,:]\d+)+|[\p{L}\p{M}\p{N}]+/gu

/** The comma below is the only right form. Text from outside may still have the old cedilla. */
const withCommas = (text: string) => text.normalize('NFC').replace(/\u015f/g, 'ș').replace(/\u015e/g, 'Ș').replace(/\u0163/g, 'ț').replace(/\u0162/g, 'Ț')

export const tokenizeRomanian = (text: string): string[] => withCommas(text).match(TOKEN_PATTERN) ?? []

/** `the` and `of the` at the end of a word, and what the word was before them. */
const ENDINGS: readonly (readonly [RegExp, string])[] = [
  [/urilor$/, ''], [/urile$/, ''], [/uri$/, ''], [/ului$/, ''], [/ul$/, ''], [/ul$/, 'u'], [/lui$/, ''], [/lor$/, ''], [/le$/, ''],
  [/ii$/, 'i'], [/ua$/, ''], [/a$/, 'ă'], [/a$/, ''], [/i$/, ''],
]
const MIN_LETTERS = 5

/**
 * Dictionary form of a word: from the table, without its ending, or as it is. Short words are left
 * alone: their ending leads too easily to another word, and an unknown word would count as known.
 */
export function lemmatizeRomanian(token: string): string {
  const word = token.toLowerCase()
  const form = wordForm(word)
  if (form) return form.lemma
  if (word.length < MIN_LETTERS) return word
  for (const [ending, stem] of ENDINGS) {
    if (!ending.test(word)) continue
    const known = wordForm(word.replace(ending, stem))
    if (known) return known.lemma
  }
  return word
}
