import type { ChunkSlotDrill, ContentTier, ImitationSentence } from '../../types'
import type { SpokenForm } from '../../../engine/types'

/** What everyday speech makes of a sentence, and how that sounds: `[spoken, soundL1]`. */
export type HeardSource = readonly [spoken: string, soundL1: string]

export const heardForm = (heard?: HeardSource): { heard?: SpokenForm } =>
  heard ? { heard: { spoken: heard[0], soundL1: heard[1] } } : {}

export interface ExchangeSource {
  id: string
  /** Absent means 1. */
  tier?: ContentTier
  call: string
  callL1: string
  callHeard?: HeardSource
  reply: string
  replyL1: string
  replyHeard?: HeardSource
  noteL1: string
}

type DrillSource = Omit<ChunkSlotDrill, 'id'>
type ImitationSource = Omit<ImitationSentence, 'id' | 'audioUrl'>

export interface PatternSource {
  id: string
  tier?: ContentTier
  frame: string
  contrastTipL1: string
  intro: { chunks: string[]; slotIndices: number[]; meaningL1: string; heard?: SpokenForm }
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
  heard?: HeardSource,
): ImitationSource => ({ sentence, questionL1, options, answer, ...heardForm(heard) })
