import type { ChunkSlotDrill, ContentTier, ImitationSentence } from '../../types'
import type { Dialect } from '../sounds'

export interface ExchangeSource {
  id: string
  /** Absent means 1. */
  tier?: ContentTier
  dialect?: Dialect
  /** `‿` joins words that are said in one breath; it is shown only in the listening layer. */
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
  tier?: ContentTier
  dialect?: Dialect
  frame: string
  contrastTipL1: string
  /** `linked` is the model sentence with its `‿`, when there is something to hear. */
  intro: { chunks: string[]; slotIndices: number[]; meaningL1: string; linked?: string }
  drills: DrillSource[]
  /** Sentences may contain `‿`. */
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
