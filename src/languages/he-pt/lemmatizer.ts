import { withoutArticle } from './seed/articles'
import { lexiconSources } from './seed/lexiconSources'
import { wordForm } from './seed/wordForms'

/** Amounts such as `1.500,50`, times such as `19:45` and `dá-me` are one word. */
const TOKEN_PATTERN = /\d+(?:[.,:]\d+)+|[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*/gu

export const tokenizePortuguese = (text: string): string[] => text.match(TOKEN_PATTERN) ?? []

const ENDINGS: Readonly<Record<string, readonly string[]>> = {
  ar: ['o', 'as', 'a', 'amos', 'am', 'ei', 'ou', 'aram', 'ava', 'avas', 'ávamos', 'avam', 'ando', 'ado', 'armos', 'arem'],
  er: ['o', 'es', 'e', 'emos', 'em', 'i', 'eu', 'eram', 'ia', 'ias', 'íamos', 'iam', 'endo', 'ido', 'ermos', 'erem'],
  ir: ['o', 'es', 'e', 'imos', 'em', 'i', 'iu', 'iram', 'ia', 'ias', 'íamos', 'iam', 'indo', 'ido', 'irmos', 'irem'],
}
const MIN_LETTERS = 5

/**
 * Forms of the core words that no text of the pack uses yet. Only for longer words: the ending
 * of a short one leads too easily to another word, and an unknown word would count as known.
 */
const inflected = new Map(
  lexiconSources.flatMap(({ text }) => {
    const lemma = withoutArticle(text)
    if (lemma.length < MIN_LETTERS || /[^\p{L}]/u.test(lemma)) return []
    const endings = lemma === text ? ENDINGS[lemma.slice(-2)] : undefined
    if (endings) return endings.map((ending) => [lemma.slice(0, -2) + ending, lemma] as const)
    if (/[ao]$/.test(lemma)) {
      return ['a', 'o', 'as', 'os'].map((ending) => [lemma.slice(0, -1) + ending, lemma] as const)
    }
    if (/[aeou]l$/.test(lemma)) return [[lemma.slice(0, -1) + 'is', lemma] as const]
    if (/m$/.test(lemma)) return [[lemma.slice(0, -1) + 'ns', lemma] as const]
    return [[lemma + (/[rz]$/.test(lemma) ? 'es' : 's'), lemma] as const]
  }),
)

/** Dictionary form of a word: from the table, by the ending of a core word, or as it is. */
export function lemmatizePortuguese(token: string): string {
  const word = token.toLowerCase()
  return wordForm(word)?.lemma ?? inflected.get(word) ?? word
}
