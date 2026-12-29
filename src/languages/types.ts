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

/** Chunks with which to complete a sentence frame. */
export interface ChunkSlotDrill {
  id: string
  /** The meaning to express, in L1. */
  cueL1: string
  /** The sentence with `___` for each slot. */
  frame: string
  /** Chunks to choose from: every part of the model answer, and typical transfer errors. */
  tiles: readonly string[]
  /** Accepted chunks, one per slot. The first variant is the model answer. */
  acceptedVariants: readonly (readonly string[])[]
}

/** A sentence to understand and then say again from memory. */
export interface ImitationSentence {
  id: string
  sentence: string
  /** Checks, in L1, that the meaning was understood before the sentence is repeated. */
  questionL1: string
  options: readonly [string, string]
  answer: 0 | 1
  audioUrl: string
}

/** Static content of one sentence pattern; learner state is in `SentencePatternProgress`. */
export interface SentencePatternItem {
  id: string
  /** The structure, with each open part in square brackets: `It depends on [X]`. */
  frame: string
  /** One line in L1 on how the L1 interferes, with L2 parts in braces. */
  contrastTipL1: string
  intro: {
    /** The model sentence in the chunks it is built from, in order. */
    chunks: readonly string[]
    /** Which of the chunks fill the open part of the frame. */
    slotIndices: readonly number[]
    meaningL1: string
    audioUrl: string
  }
  drills: readonly ChunkSlotDrill[]
  imitations: readonly ImitationSentence[]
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
  /** Sentence patterns in teaching order. */
  patterns: readonly SentencePatternItem[]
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
