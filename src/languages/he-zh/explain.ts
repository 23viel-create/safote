import type { WordExplanation } from '../types'
import { lexiconSources } from './seed/lexiconSources'
import { wordTable } from './seed/wordTable'
import { heardOf } from './sounds'

const coreWords = new Map(lexiconSources.map((entry) => [entry.text, entry]))

/** Where the pinyin hides a sound. Checked in this order. */
const NOTES: readonly (readonly [RegExp, string])[] = [
  [/(?:^|[^a-z])[jqxy]u/, 'ה-{u} כאן היא {ü}: שפתיים של ״או״, לשון של ״אי״.'],
  [/iu\d/, 'ב-{iu} מסתתרת {o}: {iou}.'],
  [/ui\d/, 'ב-{ui} מסתתרת {e}: {uei}.'],
  [/[^jqxyaeiou]un\d/, 'ב-{un} מסתתרת {e}: {uen}.'],
  [/r\d$/, 'ה-{儿} נבלעת לתוך ההברה, ולשון עולה לאחור.'],
]

export function soundNote(numbered: string): string | null {
  return NOTES.find(([pattern]) => pattern.test(numbered))?.[1] ?? null
}

/** What a tap on a word of a story shows. */
export function explainWord(word: string): WordExplanation | null {
  const entry = wordTable.get(word)
  if (!entry?.glossL1) return null
  const partsL1 = coreWords.get(word)?.partsL1
  return {
    glossL1: entry.glossL1,
    noteL1: soundNote(entry.numbered),
    heard: heardOf([[{ surface: word, numbered: entry.numbered }]]),
    ...(partsL1 && { partsL1 }),
  }
}
