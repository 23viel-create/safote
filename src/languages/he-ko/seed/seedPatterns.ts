import type { SentencePatternItem } from '../../types'
import { hideAnswer } from '../../shared/tileOrder'
import { audioUrl } from './audioPaths'
import { heardOf, print } from '../sounds'
import {
  callPath,
  exchangeSources,
  patternImitationPath,
  patternIntroPath,
  patternSources,
  replyPath,
  teachingOrder,
} from './patternSources'

const exchanges = exchangeSources.map((source): SentencePatternItem => {
  const { id, tier, callL1, replyL1, noteL1 } = source
  const [call, reply] = [print(source.call), print(source.reply)]
  const [callHeard, replyHeard] = [heardOf(source.call), heardOf(source.reply)]
  return {
    id,
    tier,
    frame: `${call}[${reply}]`,
    contrastTipL1: noteL1,
    intro: {
      chunks: [call, reply],
      slotIndices: [1],
      meaningL1: `${callL1} ← ${replyL1}`,
      audioUrl: audioUrl(callPath(id)),
      heard: callHeard,
    },
    drills: [],
    imitations: [],
    exchange: {
      call,
      callL1,
      callAudioUrl: audioUrl(callPath(id)),
      callHeard,
      reply,
      replyL1,
      replyAudioUrl: audioUrl(replyPath(id)),
      replyHeard,
      echoRoot: [],
    },
  }
})

const patterns = patternSources.map((source): SentencePatternItem => {
  const chunks = source.intro.chunks.map(print)
  return {
    ...source,
    frame: print(source.frame),
    intro: {
      ...source.intro,
      chunks,
      audioUrl: audioUrl(patternIntroPath(source.id)),
      heard: heardOf(source.intro.chunks.join(' ')),
    },
    drills: source.drills.map((drill, i) => ({
      ...hideAnswer({
        ...drill,
        frame: print(drill.frame),
        tiles: drill.tiles.map(print),
        acceptedVariants: drill.acceptedVariants.map((answer) => answer.map(print)),
      }),
      id: `${source.id}-slot-${i + 1}`,
    })),
    imitations: source.imitations.map((item, i) => ({
      ...item,
      sentence: print(item.sentence),
      id: `${source.id}-eit-${i + 1}`,
      audioUrl: audioUrl(patternImitationPath(source.id, i)),
      heard: heardOf(item.sentence),
    })),
  }
})

const byId = new Map([...exchanges, ...patterns].map((item) => [item.id, item]))

/** What can be used on the first day comes first; the order is that of `teachingOrder`. */
export const seedPatterns: readonly SentencePatternItem[] = teachingOrder.map((id) => byId.get(id)!)
