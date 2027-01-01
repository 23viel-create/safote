import { wordForm } from './seed/wordForms'

/** Amounts such as `1.500,50`, times such as `19:45`, and `’ne` or `auf’m` are one word. */
const TOKEN_PATTERN = /\d+(?:[.,:]\d+)+|’?[\p{L}\p{M}\p{N}]+(?:’[\p{L}\p{M}]+)*/gu

export const tokenizeGerman = (text: string): string[] => text.match(TOKEN_PATTERN) ?? []

/**
 * Dictionary form of a word, from the table or as it is. Endings are not guessed: in German they
 * lead too easily to another word (`Arme`, `arme`), and an unknown word would count as known.
 */
export const lemmatizeGerman = (token: string): string => wordForm(token)?.lemma ?? token.toLowerCase()
