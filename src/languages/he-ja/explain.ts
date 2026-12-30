import type { WordExplanation } from '../types'
import { lexiconSources } from './seed/lexiconSources'
import { wordTable } from './seed/wordTable'
import { hebrewOf, heardWord, moraeOf } from './sounds'

const coreWords = new Map(lexiconSources.map((entry) => [entry.text, entry]))

/** What an ear that is used to Hebrew would miss in a word. Checked in this order. */
export function soundNote(reading: string): string | null {
  const morae = moraeOf(reading)
  if (morae.some(({ kind }) => kind === 'pause')) return '{っ}: עוצרים את האוויר למשך מורה שלמה.'
  if (morae.some(({ kind }) => kind === 'long')) return 'תנועה ארוכה: מחזיקים אותה עוד מורה, בלי להדגיש.'
  if (hebrewOf(morae).includes('(')) return 'התנועה שבסוגריים נאמרת בלחש. המורה נשארת.'
  return null
}

/** What a tap on a word of a story shows. */
export function explainWord(word: string): WordExplanation | null {
  const entry = wordTable.get(word)
  if (!entry) return null
  const partsL1 = coreWords.get(word)?.partsL1
  return {
    glossL1: entry.glossL1,
    noteL1: soundNote(entry.reading),
    heard: heardWord(entry.reading),
    ...(partsL1 && { partsL1 }),
  }
}
