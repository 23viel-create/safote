import { normalizeAmharic, wordForm } from './seed/wordForms'

/** The word divider `፡` of older print divides words like a space. */
const TOKEN_PATTERN = /\d+(?:[.,:]\d+)+|[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*/gu

export const tokenizeAmharic = (text: string): string[] => text.match(TOKEN_PATTERN) ?? []

/** Dictionary form of a word from the table, or the word itself in the usual spelling. */
export function lemmatizeAmharic(token: string): string {
  const word = normalizeAmharic(token)
  return wordForm(word)?.lemma ?? word
}
