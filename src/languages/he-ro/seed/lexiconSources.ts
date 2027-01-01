import type { SpokenForm } from '../../../engine/types'
import { soundOf } from '../sounds'
import { markStress } from '../stress'
import { tier2Rows, tier3Rows } from './lexiconAdvanced'
import { tier1Rows } from './lexiconTier1'

export type TrapTag =
  | 'central_vowel'
  | 'diacritic'
  | 'soft_hard'
  | 'final_i'
  | 'article'
  | 'neuter'
  | 'root_change'
  | 'number'
  | 'subjunctive'
  | 'past'
  | 'dative'
  | 'double_negation'
  | 'genitive'
  | 'pe_object'
  | 'clitic'
  | 'formal'
  | 'false_friend'
  | 'familiar'
  | 'discourse'

/** The words of the he-ro pack. Every noun comes with its article, so with its gender. */
export interface LexiconEntry {
  id: string
  text: string
  /** With the stress that print does not show. */
  heard: SpokenForm
  trap?: TrapTag
  meaningL1: string
  tipL1: string
  example: string
  categories: readonly [string, string]
  answer: 0 | 1
  tier: 1 | 2 | 3
}

/** A name for files and records: plain letters, so that it never has to be escaped. */
const idOf = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/['’\s]+/g, '-')
    .replace(/[^a-z-]/g, '')

/** `text | trap | meaning | tip | example | category/category | which of them`. */
const readRows = (rows: string, tier: 1 | 2 | 3): LexiconEntry[] =>
  rows
    .trim()
    .split('\n')
    .map((row) => {
      const cells = row.split(/\s*\|\s*/)
      const [text, trap, meaningL1, tipL1, example, categories, answer] = cells
      if (cells.length !== 7) throw new Error(`Row "${text}" has ${cells.length} cells`)
      return {
        id: idOf(text!),
        text: text!,
        heard: { spoken: markStress(text!), soundL1: soundOf(text!) },
        ...(trap && { trap: trap as TrapTag }),
        meaningL1: meaningL1!,
        tipL1: tipL1!,
        example: example!,
        categories: categories!.split('/') as [string, string],
        answer: Number(answer) as 0 | 1,
        tier,
      }
    })

export const lexiconSources: readonly LexiconEntry[] = [
  ...readRows(tier1Rows, 1),
  ...readRows(tier2Rows, 2),
  ...readRows(tier3Rows, 3),
]
