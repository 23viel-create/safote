import { lexiconSources } from './lexiconSources'
import { nouns, verbForms } from './wordForms'

export interface WordEntry {
  /** The word it belongs to: a noun as it is, a verb with `다`. */
  lemma: string
  glossL1: string
  /** Takes particles. */
  isNoun: boolean
}

const rowsOf = (rows: string) =>
  rows
    .trim()
    .split('\n')
    .map((row) => row.split('|').map((cell) => cell.trim()))

/** The words of the lexicon that are written without a space. A dictionary form is no noun. */
const fromLexicon = lexiconSources
  .filter(({ text }) => !text.includes(' '))
  .map(({ text, meaningL1 }): [string, WordEntry] => [
    text,
    { lemma: text, glossL1: meaningL1, isNoun: !text.endsWith('다') },
  ])

/** Every word and verb form of the stories and of the texts that measure reading. */
export const wordTable: ReadonlyMap<string, WordEntry> = new Map([
  ...fromLexicon,
  ...rowsOf(nouns).map(([word, glossL1]): [string, WordEntry] => [
    word!,
    { lemma: word!, glossL1: glossL1!, isNoun: true },
  ]),
  ...rowsOf(verbForms).map(([form, lemma, glossL1]): [string, WordEntry] => [
    form!,
    { lemma: lemma!, glossL1: glossL1!, isNoun: false },
  ]),
])

/** What counts as known when the coverage of a text is checked. */
export const knownLemmas: ReadonlySet<string> = new Set([...wordTable.values()].map(({ lemma }) => lemma))
