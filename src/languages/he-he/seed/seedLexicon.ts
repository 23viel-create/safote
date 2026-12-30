import { createFsrsState } from '../../../engine/fsrs'
import type { LexicalUnit } from '../../../engine/types'
import type { UnitLearningMetadata } from '../../types'
import { SLOT_MARK, plain, pointed } from '../niqqud'
import { audioUrl } from './audioPaths'
import { type LexiconEntry, lexiconSources } from './lexiconSources'

export const wordPath = (id: string) => `words/${id}`

/** The learner knows every word; what is new is saying or writing it this way without thinking. */
export const createSeedUnits = (): LexicalUnit[] =>
  lexiconSources.map((entry) => ({
    id: entry.id,
    pairId: 'he-he',
    text: plain(entry.spoken),
    glossL1: entry.meaningL1,
    transferTrapTag: entry.trap,
    introducedAtIso: null,
    fsrs: createFsrsState(),
    recentRtMs: [],
    recentOutcomes: [],
    meanRtMs: null,
    cvrt: null,
    stage: 'target_i_plus_1',
    tier: entry.tier,
    firstAutomatedIso: null,
  }))

/** The letters before each `°`: exactly those that the habit gets wrong. */
export const letterSlots = ({ spoken }: Pick<LexiconEntry, 'spoken'>): string => {
  const parts = spoken.split(SLOT_MARK).map(plain)
  const last = parts.pop()!
  return parts.map((part) => `${part.slice(0, -1)}_`).join('') + last
}

export const seedCatalog: Readonly<Record<string, UnitLearningMetadata>> = Object.fromEntries(
  lexiconSources.map((entry) => {
    const spoken = pointed(entry.spoken)
    return [
      entry.id,
      {
        meaningL1: entry.meaningL1,
        tipL1: entry.tipL1,
        exampleSentence: entry.example,
        vowelSlots: letterSlots(entry),
        semanticCategories: entry.categories,
        semanticAnswer: entry.answer,
        audioUrl: audioUrl(wordPath(entry.id)),
        enforcementTier: entry.enforcementTier,
        heard: { spoken, soundL1: spoken, ...(entry.avoid && { avoid: entry.avoid }) },
      },
    ]
  }),
)
