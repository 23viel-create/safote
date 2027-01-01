import type { SentencePatternItem } from '../../types'
import { heardAs } from '../sounds'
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
      callHeard: heardAs(call),
      reply,
      replyL1,
      replyAudioUrl: audioUrl(replyPath(id)),
      replyHeard: heardAs(reply),
      echoRoot: [],
    },
  }),
)

const patterns = patternSources.map(
  (source): SentencePatternItem => ({
    ...source,
    intro: {
      ...source.intro,
      audioUrl: audioUrl(patternIntroPath(source.id)),
      heard: heardAs(source.intro.chunks.join(' ')),
    },
    drills: source.drills.map((drill, i) => ({ ...hideAnswer(drill), id: `${source.id}-slot-${i + 1}` })),
    imitations: source.imitations.map((item, i) => ({
      ...item,
      id: `${source.id}-eit-${i + 1}`,
      audioUrl: audioUrl(patternImitationPath(source.id, i)),
      heard: heardAs(item.sentence),
    })),
  }),
)

/** Greetings can be used on the first day. The other exchanges come once sentences are under way. */
export const seedPatterns: readonly SentencePatternItem[] = [
  ...exchanges.slice(0, 2),
  ...patterns.slice(0, 3),
  ...exchanges.slice(2, 6),
  ...patterns.slice(3, 16),
  ...exchanges.slice(6, 8),
  ...patterns.slice(16),
  ...exchanges.slice(8),
]
