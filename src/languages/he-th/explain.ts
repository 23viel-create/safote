import type { WordExplanation } from '../types'
import { lexiconSources } from './seed/lexiconSources'
import { wordTable } from './seed/wordTable'
import { heardWord } from './sounds'

const isanWords = new Set(lexiconSources.flatMap(({ text, trap }) => (trap === 'isan' ? [text] : [])))

/** What a tap on a word of a story shows: its meaning, and tone, length and class by syllable. */
export function explainWord(word: string): WordExplanation | null {
  const entry = wordTable.get(word)
  if (!entry) return null
  const { noteL1, ...heard } = heardWord({ surface: word, ...entry })
  const isan = isanWords.has(word) && word !== 'สวน' && word !== 'อีสาน' ? ' ניב איסאן.' : ''
  return { glossL1: entry.glossL1, noteL1: `${noteL1}${isan}`, heard }
}
