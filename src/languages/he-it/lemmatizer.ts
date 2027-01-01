import { withoutArticle } from './seed/articles'
import { lexiconSources } from './seed/lexiconSources'
import { wordForm } from './seed/wordForms'

/**
 * Amounts such as `1.500,50` and times such as `19:45` are one word. `l'amico` is two, and the
 * first keeps its apostrophe; so do `po'` and `un'`.
 */
const TOKEN_PATTERN = /\d+(?:[.,:]\d+)+|[\p{L}\p{M}]+['’](?=\p{L})|po['’]|[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*/giu

export const tokenizeItalian = (text: string): string[] => text.match(TOKEN_PATTERN) ?? []

const ENDINGS: Readonly<Record<string, readonly string[]>> = {
  are: ['o', 'i', 'a', 'iamo', 'ate', 'ano', 'avo', 'avi', 'ava', 'avamo', 'avano', 'ato', 'ata', 'ati', 'ando'],
  ere: ['o', 'i', 'e', 'iamo', 'ete', 'ono', 'evo', 'evi', 'eva', 'evamo', 'evano', 'endo'],
  ire: ['o', 'i', 'e', 'iamo', 'ite', 'ono', 'ivo', 'ivi', 'iva', 'ivamo', 'ivano', 'ito', 'ita', 'endo'],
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
    const stem = lemma.slice(0, -1)
    const endings = lemma === text ? ENDINGS[lemma.slice(-3)] : undefined
    if (endings) return endings.map((ending) => [lemma.slice(0, -3) + ending, lemma] as const)
    if (lemma !== text) return [[stem + (/a$/.test(lemma) ? 'e' : 'i'), lemma] as const]
    return /o$/.test(lemma) ? ['a', 'i', 'e'].map((ending) => [stem + ending, lemma] as const) : []
  }),
)

/** Dictionary form of a word: from the table, by the ending of a core word, or as it is. */
export function lemmatizeItalian(token: string): string {
  const word = token.toLowerCase().replace('’', "'")
  return wordForm(word)?.lemma ?? inflected.get(word) ?? word
}
