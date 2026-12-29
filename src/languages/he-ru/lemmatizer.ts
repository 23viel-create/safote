import { lexiconSources, plainText } from './seed/lexiconSources'
import { lemmaOf, normalizeRussian } from './seed/wordForms'

const TOKEN_PATTERN = /\d+(?:[.,]\d+)+|[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*/gu

export const tokenizeRussian = (text: string): string[] => text.match(TOKEN_PATTERN) ?? []

const NOUN_ENDINGS = ['', 'а', 'я', 'у', 'ю', 'ом', 'ем', 'ой', 'ей', 'е', 'ы', 'и', 'ов', 'ам', 'ям', 'ами', 'ями', 'ах', 'ях']
const ADJECTIVE_ENDINGS = ['ый', 'ая', 'ое', 'ые', 'ого', 'ому', 'ую', 'ой', 'ым', 'ых', 'ыми', 'ом']
const MIN_LETTERS = 6

/**
 * Forms of the core words that no text of the pack uses yet. Only for long words: the ending of
 * a short one leads too easily to another word, and an unknown word would count as known.
 */
const inflected = new Map(
  lexiconSources.flatMap((entry) => {
    const lemma = normalizeRussian(plainText(entry))
    if (lemma.length < MIN_LETTERS || lemma.includes(' ')) return []
    const endings = lemma.endsWith('ый') ? ADJECTIVE_ENDINGS : NOUN_ENDINGS
    const stem = lemma.replace(/(?:ый|[аяоейь])$/, '')
    return endings.map((ending) => [stem + ending, lemma] as const)
  }),
)

/** Dictionary form of a word: from the table, by the ending of a core word, or as it is. */
export function lemmatizeRussian(token: string): string {
  const word = normalizeRussian(token)
  return lemmaOf(word) ?? inflected.get(word) ?? word
}
