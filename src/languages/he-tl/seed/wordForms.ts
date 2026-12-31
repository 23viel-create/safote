import { linked, normalize, plain } from '../tuldik'
import { lexiconSources } from './lexiconSources'
import { WORD_TABLE } from './wordTable'

export interface WordForm {
  /** The root, for whatever is built from it, so that every form of a verb counts as one word. */
  lemma: string
  /** With its marks. */
  marked: string
  glossL1: string
}

const forms = new Map<string, WordForm>()
const add = (marked: string, lemma: string, glossL1: string) => {
  const word = normalize(marked)
  if (!forms.has(word)) forms.set(word, { lemma, marked: marked.normalize('NFC'), glossL1 })
}

for (const line of WORD_TABLE.trim().split('\n')) {
  const at = line.indexOf(': ')
  for (const entry of line.slice(at + 2).split('; ')) {
    const [marked, glossL1] = entry.split('=') as [string, string]
    add(marked, line.slice(0, at), glossL1)
  }
}
for (const { marked, text, meaningL1 } of lexiconSources) {
  if (!/[\s']/.test(text)) add(marked, normalize(text), meaningL1)
}

/** `magandang` is `maganda` with its linker, and `kaibigang` is `kaibigan`. */
export function wordForm(word: string): WordForm | undefined {
  const key = normalize(word)
  const form = forms.get(key)
  if (form || !key.endsWith('ng')) return form
  const base = forms.get(key.slice(0, -2)) ?? forms.get(key.slice(0, -1))
  const marked = base && linked(base.marked)
  return marked && normalize(marked) === key ? { ...base, marked } : undefined
}

const WORD = /\p{L}[\p{L}\p{M}]*(?:-[\p{L}\p{M}]+)*/gu
const isMarked = (word: string) => plain(word) !== word

/** Adds the marks from the table. A word that is marked already is another reading, and stays. */
export const mark = (text: string): string =>
  text.normalize('NFC').replace(WORD, (word) => {
    if (isMarked(word)) return word
    const marked = wordForm(word)?.marked ?? word
    // As it is in the text: `linggo` is a week, and `Linggo` is Sunday.
    const first = /^\p{Lu}/u.test(word) ? marked.charAt(0).toUpperCase() : marked.charAt(0).toLowerCase()
    return first + marked.slice(1)
  })

/** Words of a text that have no row in the table. */
export const missingWords = (text: string): string[] =>
  (text.normalize('NFC').match(WORD) ?? []).filter((word) => !wordForm(word))

/** Every word of the table and of the lexicon, for a verdict on the pack's own texts. */
export const knownLemmas: ReadonlySet<string> = new Set([...forms.values()].map(({ lemma }) => lemma))
