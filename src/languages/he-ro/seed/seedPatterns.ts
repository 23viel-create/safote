import type { SentencePatternItem } from '../../types'
import { hideAnswer } from '../../shared/tileOrder'
import { audioUrl } from './audioPaths'
import {
  callPath,
  exchangeSources,
  patternImitationPath,
  patternIntroPath,
  patternSources,
  replyPath,
  teachingOrder,
} from './patternSources'
import { heardIn, written } from './spokenText'

const exchanges = exchangeSources.map(({ id, tier, call, callL1, reply, replyL1, noteL1 }): SentencePatternItem => {
  const callAudioUrl = audioUrl(callPath(id))
  const callHeard = heardIn(call)
  return {
    id,
    tier,
    frame: `${written(call)} [${written(reply)}]`,
    contrastTipL1: noteL1,
    intro: {
      chunks: [written(call), written(reply)],
      slotIndices: [1],
      meaningL1: `${callL1} ← ${replyL1}`,
      audioUrl: callAudioUrl,
      heard: callHeard,
    },
    drills: [],
    imitations: [],
    exchange: {
      call: written(call),
      callL1,
      callAudioUrl,
      callHeard,
      reply: written(reply),
      replyL1,
      replyAudioUrl: audioUrl(replyPath(id)),
      replyHeard: heardIn(reply),
      echoRoot: [],
    },
  }
})

const patterns = patternSources.map(
  ({ intro, ...rest }): SentencePatternItem => ({
    ...rest,
    intro: {
      ...intro,
      chunks: intro.chunks.map(written),
      audioUrl: audioUrl(patternIntroPath(rest.id)),
      heard: heardIn(intro.chunks.join(' ')),
    },
    drills: rest.drills.map((drill, i) => ({ ...hideAnswer(drill), id: `${rest.id}-slot-${i + 1}` })),
    imitations: rest.imitations.map((item, i) => ({
      ...item,
      sentence: written(item.sentence),
      id: `${rest.id}-eit-${i + 1}`,
      audioUrl: audioUrl(patternImitationPath(rest.id, i)),
      heard: heardIn(item.sentence),
    })),
  }),
)

const byId = new Map([...exchanges, ...patterns].map((item) => [item.id, item]))

/** What can be used on the first day comes first; the order is that of `teachingOrder`. */
export const seedPatterns: readonly SentencePatternItem[] = teachingOrder.map((id) => byId.get(id)!)
