import type { SentencePatternItem } from '../../types'
import { hideAnswer } from '../../shared/tileOrder'
import { audioUrl } from './audioPaths'
import { heardForm } from './patternSourceTypes'
import {
  callPath,
  exchangeSources,
  patternImitationPath,
  patternIntroPath,
  patternSources,
  replyPath,
} from './patternSources'

const exchanges = exchangeSources.map((source): SentencePatternItem => {
  const { id, tier, call, callL1, callHeard, reply, replyL1, replyHeard, noteL1 } = source
  return {
    id,
    tier,
    frame: `${call} [${reply}]`,
    contrastTipL1: noteL1,
    intro: {
      chunks: [call, reply],
      slotIndices: [1],
      meaningL1: `${callL1} ← ${replyL1}`,
      audioUrl: audioUrl(callPath(id)),
      ...heardForm(callHeard),
    },
    drills: [],
    imitations: [],
    exchange: {
      call,
      callL1,
      callAudioUrl: audioUrl(callPath(id)),
      ...(callHeard && { callHeard: heardForm(callHeard).heard }),
      reply,
      replyL1,
      replyAudioUrl: audioUrl(replyPath(id)),
      ...(replyHeard && { replyHeard: heardForm(replyHeard).heard }),
      echoRoot: [],
    },
  }
})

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

/** The visit to a shop can be used on the first day, so its four steps come before anything else. */
export const seedPatterns: readonly SentencePatternItem[] = [
  ...exchanges.slice(0, 4),
  ...patterns.slice(0, 4),
  ...exchanges.slice(4, 6),
  ...patterns.slice(4, 9),
  ...exchanges.slice(6),
  ...patterns.slice(9),
]
