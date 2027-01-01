import { withoutArticle } from './articles'
import { lexiconSources } from './lexiconSources'
import { wordTable } from './wordTable'

export interface WordForm {
  lemma: string
  glossL1: string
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
  const word = withoutArticle(text)
  if (/^\p{L}+$/u.test(word)) add(word, word, meaningL1)
}

export const wordForm = (word: string): WordForm | undefined => forms.get(word.toLowerCase().replace('’', "'"))

/** Every word of the table and of the lexicon, for a verdict on the pack's own texts. */
export const knownLemmas: ReadonlySet<string> = new Set([...forms.values()].map(({ lemma }) => lemma))
