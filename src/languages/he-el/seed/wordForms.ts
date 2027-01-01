import { hasAccent } from '../syllables'
import { withoutArticle } from './articles'
import { lexiconSources } from './lexiconSources'
import { wordTable } from './wordTable'

export interface WordForm {
  lemma: string
  glossL1: string
}

/** Small letters in NFC, the plain apostrophe, and no second accent: `αυτοκίνητό` is `αυτοκίνητο`. */
export function normalizeGreek(token: string): string {
  const word = token.normalize('NFC').toLowerCase().replace('’', "'")
  const letters = [...word]
  const accents = letters.flatMap((letter, i) => (hasAccent(letter) ? [i] : []))
  const PLAIN: Readonly<Record<string, string>> = { ά: 'α', έ: 'ε', ή: 'η', ί: 'ι', ό: 'ο', ύ: 'υ', ώ: 'ω' }
  return accents.length < 2 ? word : letters.map((letter, i) => (i === accents[1] ? PLAIN[letter]! : letter)).join('')
}

const forms = new Map<string, WordForm>()

const add = (form: string, lemma: string, glossL1: string) => {
  if (!forms.has(form)) forms.set(form, { lemma, glossL1 })
}

for (const line of wordTable.trim().split('\n')) {
  const at = line.indexOf(': ')
  for (const entry of line.slice(at + 2).split('; ')) {
    const [form, glossL1] = entry.split('=') as [string, string]
    add(form, line.slice(0, at), glossL1)
  }
}

for (const { text, meaningL1 } of lexiconSources) {
  const word = normalizeGreek(withoutArticle(text))
  if (/^\p{L}+$/u.test(word)) add(word, word, meaningL1)
}

export const wordForm = (word: string): WordForm | undefined => forms.get(normalizeGreek(word))

/** Every word of the table and of the lexicon, for a verdict on the pack's own texts. */
export const knownLemmas: ReadonlySet<string> = new Set([...forms.values()].map(({ lemma }) => lemma))
