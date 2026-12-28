import type { LexicalUnit, ProbePassage, ReadingPassage } from '../engine/types'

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

/** Two-way judgement of a word's meaning, for measuring speed of access. */
export interface SemanticProbeItem {
  id: string
  /** Items that share the same two categories. */
  contrastId: string
  text: string
  /** Concepts in L1 that classify the word without translating it. */
  categories: readonly [string, string]
  answer: 0 | 1
}

export interface SeedPack {
  /** Starter units, as they should look to a learner beginning at `now`. */
  createUnits(now: Date): LexicalUnit[]
  /** Learning metadata by unit id. */
  catalog: Readonly<Record<string, UnitLearningMetadata>>
  passages: readonly ReadingPassage[]
  hvpt: HvptPack
  /** Reserved for probes; practice must never show them. */
  probePassages: readonly ProbePassage[]
  semanticProbeItems: readonly SemanticProbeItem[]
  /** Units checked by the onboarding diagnostic. */
  diagnosticUnitIds: readonly string[]
  /** Lemmas a starting learner is presumed to know. */
  baselineLemmas: ReadonlySet<string>
  /** `placeholder` means the audio is only timing cues, not speech. */
  audioSource: 'edge-tts' | 'placeholder'
}
