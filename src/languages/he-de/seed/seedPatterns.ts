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

const exchanges = exchangeSources.map((source): SentencePatternItem => {
  const { id, tier, dialect, callL1, replyL1, noteL1 } = source
  const [call, reply] = [written(source.call), written(source.reply)]
  const [callHeard, replyHeard] = [heardIn(source.call, dialect), heardIn(source.reply, dialect)]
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
      ...(callHeard && { heard: callHeard }),
    },
    drills: [],
    imitations: [],
    exchange: {
      call,
      callL1,
      callAudioUrl: audioUrl(callPath(id)),
      ...(callHeard && { callHeard }),
      reply,
      replyL1,
      replyAudioUrl: audioUrl(replyPath(id)),
      ...(replyHeard && { replyHeard }),
      echoRoot: [],
    },
  }
})

const patterns = patternSources.map((source): SentencePatternItem => {
  const { dialect, intro, ...rest } = source
  const heard = heardIn(intro.chunks.join(' '), dialect)
  return {
    ...rest,
    intro: { ...intro, chunks: intro.chunks.map(written), audioUrl: audioUrl(patternIntroPath(source.id)), ...(heard && { heard }) },
    drills: source.drills.map((drill, i) => ({ ...hideAnswer(drill), id: `${source.id}-slot-${i + 1}` })),
    imitations: source.imitations.map((item, i) => {
      const spoken = heardIn(item.sentence, dialect)
      return {
        ...item,
        sentence: written(item.sentence),
        id: `${source.id}-eit-${i + 1}`,
        audioUrl: audioUrl(patternImitationPath(source.id, i)),
        ...(spoken && { heard: spoken }),
      }
    }),
  }
})

const byId = new Map([...exchanges, ...patterns].map((item) => [item.id, item]))

/** What can be used on the first day comes first; the order is that of `teachingOrder`. */
export const seedPatterns: readonly SentencePatternItem[] = teachingOrder.map((id) => byId.get(id)!)
