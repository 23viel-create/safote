import type { SpokenForm } from '../../../engine/types'
import { heardWord, slugOf } from '../sounds'
import { secondRows, thirdRows } from './lexiconRowsAdvanced'
import { firstRows, numberRows } from './lexiconRowsFirst'

export const trapTags = [
  'mora',
  'geminate',
  'devoicing',
  'pitch',
  'epenthesis',
  'kanji_reading',
  'number',
  'counter',
  'date',
  'word_order',
  'zero_subject',
  'particle',
  'verb_chain',
  'social_formula',
  'aizuchi',
  'discourse',
  'register',
  'indirect',
] as const
export type TrapTag = (typeof trapTags)[number]

/** The words of the he-ja pack. */
export interface LexiconEntry {
  id: string
  /** As it is printed: in kanji where people write kanji. */
  text: string
  /** In kana with the place of the drop, see `sounds.ts`. */
  reading: string
  heard: SpokenForm
  trap: TrapTag
  meaningL1: string
  /** What the kanji of a compound mean. */
  partsL1?: string
  tipL1: string
  example: string
  categories: readonly [string, string]
  answer: 0 | 1
  tier: 1 | 2 | 3
}

/** `אש+הר` for a word of as many characters becomes `{火} אש + {山} הר`. */
export function describeParts(text: string, source: string): string {
  const parts = source.split('+')
  if (parts.length !== text.length) {
    throw new Error(`"${text}" has ${text.length} characters and ${parts.length} parts`)
  }
  return parts.map((part, i) => `{${text[i]}} ${part}`).join(' + ')
}

/** `text | reading | trap | meaning | parts | tip | example | category/category | which`. */
function readRows(source: string, tier: 1 | 2 | 3): Omit<LexiconEntry, 'id'>[] {
  return source
    .trim()
    .split('\n')
    .map((row) => {
      const cells = row.split('|').map((cell) => cell.trim())
      if (cells.length !== 9) throw new Error(`Row "${cells[0]}" has ${cells.length} cells`)
      const [text, reading, trap, meaningL1, parts, tipL1, example, categories, answer] = cells as [
        string, string, string, string, string, string, string, string, string,
      ]
      return {
        text,
        reading,
        heard: heardWord(reading),
        trap: trap as TrapTag,
        meaningL1,
        ...(parts && { partsL1: describeParts(text, parts) }),
        tipL1,
        example,
        categories: categories.split('/') as [string, string],
        answer: Number(answer) as 0 | 1,
        tier,
      }
    })
}

const seen = new Set<string>()
/** The sound of the word. Of two that sound alike, the later one says what it is about. */
const idOf = (text: string, reading: string) => {
  const id = slugOf(reading.replace("'", ''))
  const name = seen.has(id) ? `${id}-${slugOf(reading)}` : id
  if (seen.has(name)) throw new Error(`"${text}" needs an id of its own`)
  seen.add(name)
  return name
}

export const lexiconSources: readonly LexiconEntry[] = [
  ...readRows(firstRows, 1),
  ...readRows(numberRows, 1),
  ...readRows(secondRows, 2),
  ...readRows(thirdRows, 3),
].map((entry) => ({ id: idOf(entry.text, entry.reading), ...entry }))
