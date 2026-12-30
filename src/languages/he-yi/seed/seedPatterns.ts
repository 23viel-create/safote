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
import { heardAs, printed } from './wordForms'

const exchanges = exchangeSources.map((source): SentencePatternItem => {
  const { id, tier, callL1, replyL1, noteL1, dialect } = source
  const [call, reply] = [printed(source.call), printed(source.reply)]
  const callHeard = heardAs(source.call, dialect)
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
      replyHeard: heardAs(source.reply, dialect),
      echoRoot: [],
    },
  }
})

const patterns = patternSources.map(
  ({ introDialect, ...source }): SentencePatternItem => ({
    ...source,
    intro: {
      ...source.intro,
      chunks: source.intro.chunks.map(printed),
      audioUrl: audioUrl(patternIntroPath(source.id)),
      heard: heardAs(source.intro.chunks.join(' '), introDialect),
    },
    drills: source.drills.map((drill, i) => ({
      ...hideAnswer({
        ...drill,
        frame: printed(drill.frame),
        tiles: drill.tiles.map(printed),
        acceptedVariants: drill.acceptedVariants.map((variant) => variant.map(printed)),
      }),
      id: `${source.id}-slot-${i + 1}`,
    })),
    imitations: source.imitations.map((item, i) => ({
      ...item,
      sentence: printed(item.sentence),
      id: `${source.id}-eit-${i + 1}`,
      audioUrl: audioUrl(patternImitationPath(source.id, i)),
      heard: heardAs(item.sentence),
    })),
  }),
)

const byId = new Map([...exchanges, ...patterns].map((item) => [item.id, item]))

/** What can be used on the first day comes first; the order is that of `teachingOrder`. */
export const seedPatterns: readonly SentencePatternItem[] = teachingOrder.map((id) => byId.get(id)!)
