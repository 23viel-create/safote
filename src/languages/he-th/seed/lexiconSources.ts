import type { SpokenForm } from '../../../engine/types'
import { heardWord, slugOf } from '../sounds'
import { secondRows, thirdRows } from './lexiconRowsAdvanced'
import { firstRows, numberRows } from './lexiconRowsFirst'

export const trapTags = [
  'tone',
  'vowel_length',
  'aspiration',
  'initial_ng',
  'question',
  'tone_class',
  'dead_syllable',
  'silent_leader',
  'pre_vowel',
  'no_copula',
  'aspect',
  'classifier',
  'number',
  'serial_verb',
  'particle_gender',
  'pronoun',
  'kreng_jai',
  'phatic',
  'attitude',
  'isan',
] as const
export type TrapTag = (typeof trapTags)[number]

/** The words of the he-th pack. */
export interface LexiconEntry {
  id: string
  text: string
  /** Syllables in Thai letters, see `sounds.ts`. */
  reading: string
  /** Another form that everyday speech uses. The recording says it. */
  said?: string
  heard: SpokenForm
  trap: TrapTag
  meaningL1: string
  tipL1: string
  example: string
  categories: readonly [string, string]
  answer: 0 | 1
  tier: 1 | 2 | 3
}

/**
 * How a table gives the sound of a word: nothing when it is one syllable that is read by the
 * rules, its syllables with hyphens, or `=` and the form that is said instead.
 */
export function readingOf(text: string, cell: string): { reading: string; said?: string } {
  if (cell === '') return { reading: text }
  if (!cell.startsWith('=')) return { reading: plainReading(cell) }
  const reading = plainReading(cell.slice(1))
  return { reading, said: reading.replaceAll('-', '') }
}

/** Dictionaries put a dot under a letter that opens a syllable together with the next one. */
const plainReading = (cell: string) => cell.replaceAll('\u0e3a', '')

/** `text | reading | trap | meaning | tip | example | category/category | which`. */
const readRows = (rows: string, tier: 1 | 2 | 3): LexiconEntry[] =>
  rows
    .trim()
    .split('\n')
    .map((row) => {
      const cells = row.split('|').map((cell) => cell.trim())
      if (cells.length !== 8) throw new Error(`Row "${cells[0]}" has ${cells.length} cells`)
      const [text, sound, trap, meaningL1, tipL1, example, categories, answer] = cells as [
        string, string, string, string, string, string, string, string,
      ]
      const { reading, said } = readingOf(text, sound)
      return {
        id: slugOf(reading),
        text,
        reading,
        ...(said && { said }),
        heard: heardWord({ surface: text, said, reading }),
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
