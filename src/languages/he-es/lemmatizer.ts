import { lexiconSources } from './seed/lexiconSources'
import { normalizeSpanish, withoutArticle, wordForm } from './seed/wordForms'

/** Amounts such as `1.500,50` and times such as `19:45` are one word. */
const TOKEN_PATTERN = /\d+(?:[.,:]\d+)+|[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*/gu

export const tokenizeSpanish = (text: string): string[] => text.match(TOKEN_PATTERN) ?? []

const ENDINGS: Readonly<Record<string, readonly string[]>> = {
  ar: ['o', 'as', 'a', 'amos', 'an', 'é', 'aste', 'ó', 'aron', 'aba', 'abas', 'ábamos', 'aban', 'ando', 'ado'],
  er: ['o', 'es', 'e', 'emos', 'en', 'í', 'iste', 'ió', 'ieron', 'ía', 'ías', 'íamos', 'ían', 'iendo', 'ido'],
  ir: ['o', 'es', 'e', 'imos', 'en', 'í', 'iste', 'ió', 'ieron', 'ía', 'ías', 'íamos', 'ían', 'iendo', 'ido'],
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
    return [[lemma + (/[aeiou]$/.test(lemma) ? 's' : 'es'), lemma] as const]
  }),
)

/** Dictionary form of a word: from the table, by the ending of a core word, or as it is. */
export function lemmatizeSpanish(token: string): string {
  const word = normalizeSpanish(token)
  return wordForm(word)?.lemma ?? inflected.get(word) ?? word
}
