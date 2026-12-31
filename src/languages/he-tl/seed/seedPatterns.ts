import type { SentencePatternItem } from '../../types'
import { hideAnswer } from '../../shared/tileOrder'
import { plain } from '../tuldik'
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

const exchanges = exchangeSources.map(({ id, tier, call, callL1, reply, replyL1, noteL1 }): SentencePatternItem => ({
  id,
  tier,
  frame: `${plain(call)} [${plain(reply)}]`,
  contrastTipL1: noteL1,
  intro: {
    chunks: [plain(call), plain(reply)],
    slotIndices: [1],
    meaningL1: `${callL1} ← ${replyL1}`,
    audioUrl: audioUrl(callPath(id)),
    heard: heardAs(call),
  },
  drills: [],
  imitations: [],
  exchange: {
    call: plain(call),
    callL1,
    callAudioUrl: audioUrl(callPath(id)),
    callHeard: heardAs(call),
    reply: plain(reply),
    replyL1,
    replyAudioUrl: audioUrl(replyPath(id)),
    replyHeard: heardAs(reply),
    echoRoot: [],
  },
}))

const patterns = patternSources.map(
  (source): SentencePatternItem => ({
    ...source,
    frame: plain(source.frame),
    intro: {
      ...source.intro,
      audioUrl: audioUrl(patternIntroPath(source.id)),
      heard: heardAs(source.intro.chunks.join(' ')),
    },
    drills: source.drills.map((drill, i) => ({
      ...hideAnswer({ ...drill, frame: plain(drill.frame) }),
      id: `${source.id}-slot-${i + 1}`,
    })),
    imitations: source.imitations.map((item, i) => ({
      ...item,
      sentence: plain(item.sentence),
      id: `${source.id}-eit-${i + 1}`,
      audioUrl: audioUrl(patternImitationPath(source.id, i)),
      heard: heardAs(item.sentence),
    })),
  }),
)

const byId = new Map([...exchanges, ...patterns].map((item) => [item.id, item]))

/** What can be used on the first day comes first; the order is that of `teachingOrder`. */
export const seedPatterns: readonly SentencePatternItem[] = teachingOrder.map((id) => byId.get(id)!)
