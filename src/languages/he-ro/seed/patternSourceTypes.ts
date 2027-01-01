import type { ChunkSlotDrill, ContentTier, ImitationSentence } from '../../types'

export interface ExchangeSource {
  id: string
  /** Absent means 1. */
  tier?: ContentTier
  call: string
  callL1: string
  reply: string
  replyL1: string
  noteL1: string
  /** The one who answers is a woman, as her words show. */
  replyIsWoman?: true
}

type DrillSource = Omit<ChunkSlotDrill, 'id'>
type ImitationSource = Omit<ImitationSentence, 'id' | 'audioUrl' | 'heard'>

export interface PatternSource {
  id: string
  tier?: ContentTier
  frame: string
  contrastTipL1: string
  /** Texts may contain `omul=omu'`. */
  intro: { chunks: string[]; slotIndices: number[]; meaningL1: string }
  drills: DrillSource[]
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
