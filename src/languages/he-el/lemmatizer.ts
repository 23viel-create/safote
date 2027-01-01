import { withoutArticle } from './seed/articles'
import { lexiconSources } from './seed/lexiconSources'
import { normalizeGreek, wordForm } from './seed/wordForms'
import { withoutMarks } from './syllables'

/** Amounts and times are one word. An apostrophe belongs to what is left of the word: `'πε`, `κάν'ς`. */
const TOKEN_PATTERN = /\d+(?:[.,:]\d+)+|(?<!\p{L})['’]\p{L}+|\p{L}+['’]\p{L}+|[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*/gu

export const tokenizeGreek = (text: string): string[] => text.match(TOKEN_PATTERN) ?? []

const ENDINGS: readonly (readonly [RegExp, readonly string[]])[] = [
  [/ος$/, ['ο', 'ου', 'ε', 'οι', 'ους', 'ων', 'η', 'ης', 'ες', 'α']],
  [/ας$/, ['α', 'ες', 'ων']],
  [/ης$/, ['η', 'ες', 'ων']],
  [/α$/, ['ας', 'ες', 'ων']],
  [/η$/, ['ης', 'εις', 'ες', 'ων']],
  [/ι$/, ['ια', 'ιου', 'ιων']],
  [/ο$/, ['ου', 'α', 'ων']],
  [/ω$/, ['εις', 'ει', 'ουμε', 'ετε', 'ουν', 'ουνε']],
]
const MIN_LETTERS = 5

/**
 * Forms of the core words that no text of the pack uses yet, compared without accents, because
 * they move. Only for longer words: the ending of a short one leads too easily to another word.
 */
const inflected = new Map(
  lexiconSources.flatMap(({ text }) => {
    const lemma = normalizeGreek(withoutArticle(text))
    const plain = withoutMarks(lemma)
    if (lemma.length < MIN_LETTERS || /[^\p{L}]/u.test(lemma)) return []
    const [ending, others] = ENDINGS.find(([pattern]) => pattern.test(plain)) ?? [/$/, []]
    return others.map((other) => [plain.replace(ending, other), lemma] as const)
  }),
)

/** Dictionary form of a word: from the table, by the ending of a core word, or as it is. */
export function lemmatizeGreek(token: string): string {
  const word = normalizeGreek(token)
  return wordForm(word)?.lemma ?? inflected.get(withoutMarks(word)) ?? word
}
