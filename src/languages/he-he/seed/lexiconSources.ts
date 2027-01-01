import type { EnforcementTier } from '../../../engine/types'
import type { ContentTier } from '../../types'
import { wordsBasic } from './wordsBasic'
import { wordsElevated } from './wordsElevated'
import { wordsPrecise } from './wordsPrecise'
import { wordsWritten } from './wordsWritten'

export interface LexiconEntry {
  id: string
  tier: ContentTier
  enforcementTier: EnforcementTier
  trap: string
  /** With vowel points. */
  spoken: string
  meaningL1: string
  /** What people say or write instead; absent where nothing is wrong with the other form. */
  avoid?: string
  tipL1: string
  example: string
  categories: readonly [string, string]
  answer: 0 | 1
  /** High words that fit the same sentence and mean something else. */
  rivals?: readonly string[]
  /** All the options of its question, the right one first. */
  options?: readonly string[]
}

const isElevated = ({ trap }: LexiconEntry) => trap === 'elevated'

/** High words and traps in turn, so that every session has both. */
const inTurn = (entries: readonly LexiconEntry[]): LexiconEntry[] => {
  const high = entries.filter(isElevated)
  const traps = entries.filter((entry) => !isElevated(entry))
  return Array.from({ length: Math.max(high.length, traps.length) }, (_, i) =>
    [high[i], traps[i]].filter((entry) => entry !== undefined),
  ).flat()
}

const all: readonly LexiconEntry[] = [...wordsBasic, ...wordsPrecise, ...wordsWritten, ...wordsElevated]

export const lexiconSources: readonly LexiconEntry[] = [1, 2, 3].flatMap((tier) =>
  inTurn(all.filter((entry) => entry.tier === tier)),
)

/** The only words that a text asks for, and that a check asks the meaning of. */
export const elevatedUnitIds: readonly string[] = lexiconSources.filter(isElevated).map(({ id }) => id)
