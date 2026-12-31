import type { SpokenForm } from '../../../engine/types'
import { heardOf, print, slugOf } from '../sounds'
import { secondRows, thirdRows } from './lexiconRowsAdvanced'
import { firstRows, numberRows } from './lexiconRowsFirst'

export const trapTags = [
  'lenis',
  'fortis',
  'aspirated',
  'vowel_lips',
  'batchim',
  'sound_change',
  'cluster',
  'descriptive_verb',
  'verb_ending',
  'particle',
  'number',
  'counter',
  'konglish',
  'honorific',
  'title',
  'register',
  'social_formula',
  'discourse',
  'indirect',
  'culture',
] as const
export type TrapTag = (typeof trapTags)[number]

/** The words of the he-ko pack. */
export interface LexiconEntry {
  id: string
  /** As it is printed. */
  text: string
  /** With the marks of `sounds.ts`. */
  source: string
  heard: SpokenForm
  trap: TrapTag
  meaningL1: string
  tipL1: string
  example: string
  categories: readonly [string, string]
  answer: 0 | 1
  tier: 1 | 2 | 3
}

/** `text | trap | meaning | tip | example | category/category | which`. */
const readRows = (rows: string, tier: 1 | 2 | 3): LexiconEntry[] =>
  rows
    .trim()
    .split('\n')
    .map((row) => {
      const cells = row.split('|').map((cell) => cell.trim())
      if (cells.length !== 7) throw new Error(`Row "${cells[0]}" has ${cells.length} cells`)
      const [source, trap, meaningL1, tipL1, example, categories, answer] = cells as [
        string, string, string, string, string, string, string,
      ]
      return {
        id: slugOf(source),
        text: print(source),
        source,
        heard: heardOf(source),
        trap: trap as TrapTag,
        meaningL1,
        tipL1,
        example,
        categories: categories.split('/') as [string, string],
        answer: Number(answer) as 0 | 1,
        tier,
      }
    })

export const lexiconSources: readonly LexiconEntry[] = [
  ...readRows(firstRows, 1),
  ...readRows(numberRows, 1),
  ...readRows(secondRows, 2),
  ...readRows(thirdRows, 3),
]
