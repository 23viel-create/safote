import type { SentencePatternItem } from '../../types'
import { plain, pointed } from '../niqqud'
import { audioUrl } from './audioPaths'
import { heardAs } from './passageText'
import {
  callPath,
  exchangeSources,
  patternImitationPath,
  patternIntroPath,
  patternSources,
  replyPath,
  teachingOrder,
} from './patternSources'
import { mixTiles } from './tiles'

const exchanges = exchangeSources.map((source): SentencePatternItem => {
  const { id, tier, enforcementTier, callL1, replyL1, noteL1 } = source
  const [call, reply] = [plain(source.call), plain(source.reply)]
  const [callHeard, replyHeard] = [heardAs(source.call), heardAs(source.reply)]
  return {
    id,
    tier,
    ...(enforcementTier && { enforcementTier }),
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
      ...(callHeard && { callHeard }),
      reply,
      replyL1,
      replyAudioUrl: audioUrl(replyPath(id)),
      ...(replyHeard && { replyHeard }),
      echoRoot: [],
    },
  }
})

const patterns = patternSources.map(({ intro, ...rest }): SentencePatternItem => {
  const { avoid, ...model } = intro
  const spoken = pointed(intro.chunks.join(' '))
  const heard = heardAs(spoken)
  return {
    ...rest,
    intro: {
      ...model,
      chunks: intro.chunks.map(plain),
      audioUrl: audioUrl(patternIntroPath(rest.id)),
      ...((heard || avoid) && { heard: { spoken, soundL1: spoken, ...(avoid && { avoid }) } }),
    },
    drills: rest.drills.map((drill, i) => ({ ...mixTiles(drill), id: `${rest.id}-slot-${i + 1}` })),
    imitations: rest.imitations.map((item, i) => {
      const said = heardAs(item.sentence)
      return {
        ...item,
        sentence: plain(item.sentence),
        id: `${rest.id}-eit-${i + 1}`,
        audioUrl: audioUrl(patternImitationPath(rest.id, i)),
        ...(said && { heard: said }),
      }
    }),
  }
})

const byId = new Map([...exchanges, ...patterns].map((item) => [item.id, item]))

/** What can be used on the first day comes first; the order is that of `teachingOrder`. */
export const seedPatterns: readonly SentencePatternItem[] = teachingOrder.map((id) => byId.get(id)!)
