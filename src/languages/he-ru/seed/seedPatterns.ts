import type { SentencePatternItem } from '../../types'
import { audioUrl } from './audioPaths'
import {
  callPath,
  exchangeSources,
  patternImitationPath,
  patternIntroPath,
  patternSources,
  replyPath,
} from './patternSources'
import { hideAnswer } from '../../shared/tileOrder'

const exchanges = exchangeSources.map(
  ({ id, tier, call, callL1, reply, replyL1, noteL1 }): SentencePatternItem => ({
    id,
    tier,
    frame: `${call} [${reply}]`,
    contrastTipL1: noteL1,
    intro: {
      chunks: [call, reply],
      slotIndices: [1],
      meaningL1: `${callL1} ← ${replyL1}`,
      audioUrl: audioUrl(callPath(id)),
    },
    drills: [],
    imitations: [],
    exchange: {
      call,
      callL1,
      callAudioUrl: audioUrl(callPath(id)),
      reply,
      replyL1,
      replyAudioUrl: audioUrl(replyPath(id)),
      echoRoot: [],
    },
  }),
)

const patterns = patternSources.map(
  (source): SentencePatternItem => ({
    ...source,
    intro: { ...source.intro, audioUrl: audioUrl(patternIntroPath(source.id)) },
    drills: source.drills.map((drill, i) => ({ ...hideAnswer(drill), id: `${source.id}-slot-${i + 1}` })),
    imitations: source.imitations.map((item, i) => ({
      ...item,
      id: `${source.id}-eit-${i + 1}`,
      audioUrl: audioUrl(patternImitationPath(source.id, i)),
    })),
  }),
)

/** Greetings can be used on the first day. The other exchanges come once sentences are under way. */
export const seedPatterns: readonly SentencePatternItem[] = [
  ...exchanges.slice(0, 2),
  ...patterns.slice(0, 6),
  ...exchanges.slice(2, 5),
  ...patterns.slice(6),
  ...exchanges.slice(5),
]
