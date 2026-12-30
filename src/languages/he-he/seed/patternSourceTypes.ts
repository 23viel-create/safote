import type { EnforcementTier } from '../../../engine/types'
import type { ChunkSlotDrill, ContentTier, ImitationSentence } from '../../types'

export interface ExchangeSource {
  id: string
  tier: ContentTier
  enforcementTier?: EnforcementTier
  /** With vowel points where the voice needs them; the screen shows it without. */
  call: string
  callL1: string
  reply: string
  replyL1: string
  noteL1: string
}

type DrillSource = Omit<ChunkSlotDrill, 'id'>
type ImitationSource = Omit<ImitationSentence, 'id' | 'audioUrl' | 'heard'>

export interface PatternSource {
  id: string
  tier: ContentTier
  enforcementTier: EnforcementTier
  frame: string
  contrastTipL1: string
  /** Chunks may carry vowel points. `avoid` is the common deviation, for the listening layer. */
  intro: { chunks: string[]; slotIndices: number[]; meaningL1: string; avoid?: string }
  drills: DrillSource[]
  /** Sentences may carry vowel points. */
  imitations: ImitationSource[]
}

export const drill = (cueL1: string, frame: string, tiles: string[], ...answer: string[]): DrillSource => ({
  cueL1,
  frame,
  tiles,
  acceptedVariants: [answer],
})

/** The first option is the right one, unless `answer` says otherwise. */
export const imitate = (
  sentence: string,
  questionL1: string,
  options: readonly [string, string],
  answer: 0 | 1 = 0,
): ImitationSource => ({ sentence, questionL1, options, answer })
