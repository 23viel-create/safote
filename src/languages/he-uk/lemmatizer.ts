import { lemmaOf, normalizeUkrainian } from './seed/wordForms'

/** The apostrophe of `пʼять` is U+02BC, a letter to Unicode, so it never splits a word. */
const TOKEN_PATTERN = /\d+(?:[.,:]\d+)+|[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*/gu

export const tokenizeUkrainian = (text: string): string[] => text.match(TOKEN_PATTERN) ?? []

/**
 * Dictionary form of a word, or the word as it is. Only the table decides: roots change their
 * vowels and consonants (`кіт`, `кота`), so endings would lead to the wrong word.
 */
export function lemmatizeUkrainian(token: string): string {
  const word = normalizeUkrainian(token)
  return lemmaOf(word) ?? word
}
