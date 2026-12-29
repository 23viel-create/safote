import { lexiconSources } from './seed/lexiconSources'
import { normalizeFrench, withoutArticle, wordForm } from './seed/wordForms'

/** An apostrophe ends a word, since `l'ami` is two of them, except inside `aujourd'hui`. */
const TOKEN_PATTERN = /aujourd['’]hui|\d+(?:[.,]\d+)+|[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*/giu

export const tokenizeFrench = (text: string): string[] => text.match(TOKEN_PATTERN) ?? []

const VERB_ENDINGS = ['e', 'es', 'ons', 'ez', 'ent', 'é', 'ée', 'és', 'ées', 'ais', 'ait', 'aient', 'ant']
const MIN_LETTERS = 6

/**
 * Forms of the core words that no text of the pack uses yet. Only for long words: the ending of
 * a short one leads too easily to another word, and an unknown word would count as known.
 */
const inflected = new Map(
  lexiconSources.flatMap(({ text }) => {
    const lemma = withoutArticle(text)
    if (lemma.length < MIN_LETTERS || /[^\p{L}]/u.test(lemma)) return []
    const isVerb = lemma.endsWith('er') && !text.includes(' ')
    const stem = isVerb ? lemma.slice(0, -2) : lemma
    const endings = isVerb ? VERB_ENDINGS : ['s', 'e', 'es']
    return endings.map((ending) => [stem + ending, lemma] as const)
  }),
)

/** Dictionary form of a word: from the table, by the ending of a core word, or as it is. */
export function lemmatizeFrench(token: string): string {
  const word = normalizeFrench(token)
  return wordForm(word)?.lemma ?? inflected.get(word) ?? word
}
