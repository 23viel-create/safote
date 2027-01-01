import { createFsrsState } from '../../../engine/fsrs'
import type { WholeWordChoice } from '../../../engine/precision'
import type { LexicalUnit } from '../../../engine/types'
import type { UnitLearningMetadata } from '../../types'
import { plain, pointed } from '../niqqud'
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

const BLANK = '___'
const LEGAL = ['תקינה', 'טעות']

/** The question about a unit: its whole form in a real sentence, never a letter of it. */
export const wholeWordOf = (entry: LexiconEntry): WholeWordChoice => {
  const text = plain(entry.spoken)
  const sentence = entry.example.replace(text, BLANK)
  if (entry.rivals) {
    return { promptL1: `השלימו: ${entry.meaningL1}.`, sentence, options: [text, ...entry.rivals], answer: 0 }
  }
  if (entry.options) return { promptL1: 'איך הוגים את זה כתקנו?', sentence, options: entry.options, answer: 0 }
  // A form that is allowed is never one of two: that would make the other one right.
  if (!entry.avoid) {
    return { promptL1: `הצורה {${text}}: תקינה או טעות?`, sentence: entry.example, options: LEGAL, answer: 0 }
  }
  // Mixed with the forms that are allowed, so that a verdict has to be thought about.
  if (entry.trap === 'smikhut' || entry.trap === 'connectors') {
    return {
      promptL1: `הצורה {${entry.avoid}}: תקינה או טעות?`,
      sentence: entry.example.replace(text, entry.avoid),
      options: LEGAL,
      answer: entry.enforcementTier === 'red_flag' ? 1 : 0,
    }
  }
  const promptL1 =
    entry.trap === 'direction'
      ? `${entry.meaningL1}. מה הניסוח המדויק?`
      : entry.enforcementTier === 'red_flag'
        ? 'מה הצורה התקנית?'
        : 'מה הניסוח המדויק בכתיבה?'
  return { promptL1, sentence, options: [text, entry.avoid], answer: 0 }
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
        vowelSlots: plain(entry.spoken),
        wholeWord: wholeWordOf(entry),
        semanticCategories: entry.categories,
        semanticAnswer: entry.answer,
        audioUrl: audioUrl(wordPath(entry.id)),
        enforcementTier: entry.enforcementTier,
        heard: { spoken, soundL1: spoken, ...(entry.avoid && { avoid: entry.avoid }) },
      },
    ]
  }),
)
