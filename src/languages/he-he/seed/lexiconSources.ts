import type { EnforcementTier } from '../../../engine/types'
import type { ContentTier } from '../../types'
import { wordsBasic } from './wordsBasic'
import { wordsPrecise } from './wordsPrecise'
import { wordsWritten } from './wordsWritten'

export interface LexiconEntry {
  id: string
  tier: ContentTier
  enforcementTier: EnforcementTier
  trap: string
  /** With vowel points, and `°` after each letter that the spelling drill hides. */
  spoken: string
  meaningL1: string
  /** What people say or write instead; absent where nothing is wrong with the other form. */
  avoid?: string
  tipL1: string
  example: string
  categories: readonly [string, string]
  answer: 0 | 1
}

export const lexiconSources: readonly LexiconEntry[] = [...wordsBasic, ...wordsPrecise, ...wordsWritten]
