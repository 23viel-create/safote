import type { LexicalUnit, ReadingPassage } from '../engine/types'

/** Static teaching content for one unit; learner state stays in `LexicalUnit`. */
export interface UnitLearningMetadata {
  meaningL1: string
  /** Short tip about the transfer trap in L1, with each L2 part in braces: `{affect}`. */
  tipL1: string
  exampleSentence: string
  /** The unit's text with each letter to fill in replaced by `_`. */
  vowelSlots: string
  /** Two concepts in L1 for Flash Decision. They classify the unit without translating it. */
  semanticCategories: readonly [string, string]
  semanticAnswer: 0 | 1
  audioUrl: string
}

export interface HvptPair {
  id: string
  words: readonly [string, string]
}

export interface HvptPack {
  pairs: readonly HvptPair[]
  speakerIds: readonly string[]
  audioUrl(word: string, speakerId: string): string
}

export interface SeedPack {
  /** Starter units, as they should look to a learner beginning at `now`. */
  createUnits(now: Date): LexicalUnit[]
  /** Learning metadata by unit id. */
  catalog: Readonly<Record<string, UnitLearningMetadata>>
  passages: readonly ReadingPassage[]
  hvpt: HvptPack
  /** `placeholder` means the audio is only timing cues, not speech. */
  audioSource: 'edge-tts' | 'placeholder'
}
