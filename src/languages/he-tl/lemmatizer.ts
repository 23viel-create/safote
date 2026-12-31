import { wordForm } from './seed/wordForms'
import { normalize } from './tuldik'

/** `nag-order` and `alas-otso` are one word. The apostrophe of `'di` is not part of it. */
const TOKEN_PATTERN = /[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*/gu

export const tokenizeTagalog = (text: string): string[] => text.match(TOKEN_PATTERN) ?? []

/** The root of a word from the table. A word that is not there stays as it is, so it counts as unknown. */
export function lemmatizeTagalog(token: string): string {
  return wordForm(token)?.lemma ?? normalize(token)
}
