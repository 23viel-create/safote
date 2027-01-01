import { createFsrsState } from '../../../engine/fsrs'
import { STRESS_MARK, hasStressMark } from '../../../engine/stress'
import type { LexicalUnit } from '../../../engine/types'
import type { UnitLearningMetadata } from '../../types'
import { heardAs } from '../sounds'
import { audioUrl } from './audioPaths'
import { type LexiconEntry, lexiconSources, plainText } from './lexiconSources'
import { rootNoteOf } from './rootNotes'

export const wordPath = (id: string) => `words/${id}`

/** Nothing is presumed known, not even by a speaker of Russian: that is where the traps are. */
export const createSeedUnits = (): LexicalUnit[] =>
  lexiconSources.map((entry) => ({
    id: entry.id,
    pairId: 'he-uk',
    text: plainText(entry),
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

const MAX_SLOTS = 2

/**
 * The letters to fill in: those that only Ukrainian has or that are mixed up in it, or else those
 * that look like Latin ones. The first letter stays, so that the word can be found.
 */
export function letterSlots(stressed: string): string {
  const clusters = stressed.match(/\P{M}\p{M}*/gu)!
  const where = (letters: string) =>
    clusters.flatMap((cluster, i) =>
      i > 0 && letters.includes(cluster.replace(STRESS_MARK, '')) ? [i] : [],
    )
  const chosen = [...where('ʼіиїєґгщ'), ...where('оь'), ...where('внрсух')].slice(0, MAX_SLOTS)
  const slots = new Set(chosen.length > 0 ? chosen : [clusters.length - 1])
  return clusters.map((cluster, i) => (slots.has(i) ? '_' : cluster)).join('')
}

export const seedCatalog: Readonly<Record<string, UnitLearningMetadata>> = Object.fromEntries(
  lexiconSources.map((entry: LexiconEntry) => {
    const partsL1 = rootNoteOf(plainText(entry))
    return [
      entry.id,
      {
        meaningL1: entry.meaningL1,
        tipL1: entry.tipL1,
        exampleSentence: entry.example,
        vowelSlots: letterSlots(entry.stressed),
        semanticCategories: entry.categories,
        semanticAnswer: entry.answer,
        audioUrl: audioUrl(wordPath(entry.id)),
        heard: heardAs(entry.stressed),
        ...(partsL1 && { partsL1 }),
        ...(hasStressMark(entry.stressed) && { stressedForm: entry.stressed }),
      },
    ]
  }),
)
