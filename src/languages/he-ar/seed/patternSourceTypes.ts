import type { ChunkSlotDrill, ContentTier, ImitationSentence } from '../../types'

export interface ExchangeSource {
  id: string
  call: string
  callL1: string
  reply: string
  replyL1: string
  /** Root that the reply takes up from the call. Empty when the reply is a fixed phrase. */
  echoRoot: string
  noteL1: string
  /** Pronunciation where the general transliteration does not fit. */
  replyTransliteration?: string
}

type DrillSource = Omit<ChunkSlotDrill, 'id'>
type ImitationSource = Omit<ImitationSentence, 'id' | 'audioUrl'>

export interface PatternSource {
  id: string
  /** Absent means 1. */
  tier?: ContentTier
  frame: string
  contrastTipL1: string
  intro: { chunks: readonly string[]; slotIndices: readonly number[]; meaningL1: string }
  drills: readonly DrillSource[]
  imitations: readonly ImitationSource[]
}

export const drill = (
  cueL1: string,
  frame: string,
  tiles: readonly string[],
  ...answer: readonly string[]
): DrillSource => ({ cueL1, frame, tiles, acceptedVariants: [answer] })

export const imitate = (
  sentence: string,
  questionL1: string,
  options: readonly [string, string],
  answer: 0 | 1 = 0,
): ImitationSource => ({ sentence, questionL1, options, answer })
