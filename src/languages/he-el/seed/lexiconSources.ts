import type { SpokenForm } from '../../../engine/types'
import { tier2Rows, tier3Rows } from './lexiconAdvanced'
import { tier1Rows } from './lexiconTier1'
import { textSlug } from './audioPaths'
import { heardIn } from './spokenText'

export type TrapTag =
  | 'letters'
  | 'stress'
  | 'sound'
  | 'number'
  | 'gender'
  | 'accusative'
  | 'vocative'
  | 'na_verb'
  | 'aspect'
  | 'clitic'
  | 'genitive'
  | 'iotacism'
  | 'elision'
  | 'formal'
  | 'false_friend'
  | 'diminutive'
  | 'discourse'

/** The words of the he-el pack. Every noun comes with its article, so with its gender. */
export interface LexiconEntry {
  id: string
  text: string
  /** What the letters do not give away. */
  heard: SpokenForm
  trap?: TrapTag
  meaningL1: string
  tipL1: string
  example: string
  categories: readonly [string, string]
  answer: 0 | 1
  tier: 1 | 2 | 3
}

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
        id: textSlug(text!),
        text: text!,
        heard: heardIn(text!),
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
