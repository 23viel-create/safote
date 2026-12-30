import { WORD, composeLetters } from './letters'
import { wordForm } from './seed/wordForms'

const TOKEN = new RegExp(`\\d+(?:[.,:]\\d+)*|${WORD.source}`, 'gu')

export const tokenizeYiddish = (text: string): string[] => composeLetters(text).match(TOKEN) ?? []

/** Dictionary form of a word from the table, or the word itself in one spelling. */
export function lemmatizeYiddish(token: string): string {
  const word = composeLetters(token)
  return wordForm(word)?.lemma ?? word
}
