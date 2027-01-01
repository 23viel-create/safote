import type { PrecisionCheck, WholeWordChoice } from '../engine/precision'
import type {
  EnforcementTier,
  FoundationCardRef,
  LexicalUnit,
  ProbePassage,
  ReadingPassage,
  SpokenForm,
  TextToken,
} from '../engine/types'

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
  /** The text with its stress mark. It is shown wherever the word is taught, but not in a test. */
  stressedForm?: string
  /** Root letters as the unit's text shows them, for languages built on roots. */
  rootLetters?: readonly string[]
  /** Positions of letters in the unit's text that are not heard. */
  silentIndices?: readonly number[]
  /** Positions of letters in the unit's text that are said long, though nothing shows it. */
  geminateIndices?: readonly number[]
  /** A word that Yiddish spells as Hebrew does, and so is known by sight rather than spelled out. */
  isLoshnKoydesh?: boolean
  /** How the unit sounds, in L1 letters, with what everyday speech makes of it. */
  heard?: SpokenForm
  /** What the unit is made of, with L2 parts in braces. */
  partsL1?: string
  enforcementTier?: EnforcementTier
  /** Characters that a blank may be mixed up with, for the spelling drill. */
  slotRivals?: readonly string[]
  /** Asked in place of letters to fill in, for speakers of the language: whole forms to choose from. */
  wholeWord?: WholeWordChoice
}

/**
 * Who speaks in a clip, and whether it is a person. `synthetic_placeholder` is a computer voice
 * that learners are told to treat as a draft; `synthetic_voice` is one that models the sounds
 * reliably.
 */
export interface ClipInfo {
  readonly source: 'synthetic_placeholder' | 'synthetic_voice' | 'human_recording'
  readonly speakerId: string
  /** Variety of the target language that is heard, in the pack's own terms. */
  readonly dialect: string
  /** When the last word ends. Clips may go on in silence. */
  readonly speechEndMs?: number
}

/** Part of an offline pack: 1 serves stages 1-4, 2 stages 5-8 and 3 stages 9-12. */
export type ContentTier = 1 | 2 | 3

/** A social formula and the reply it calls for. */
export interface CallResponse {
  call: string
  callL1: string
  callAudioUrl: string
  reply: string
  replyL1: string
  replyAudioUrl: string
  callHeard?: SpokenForm
  replyHeard?: SpokenForm
  /** Letters of the root that the reply takes up; empty when the reply is a fixed phrase. */
  echoRoot: readonly string[]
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
  heard?: SpokenForm
}

/** Static content of one sentence pattern; learner state is in `SentencePatternProgress`. */
export interface SentencePatternItem {
  id: string
  /** Absent means 1. It groups the content and its audio, and does not lock anything. */
  tier?: ContentTier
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
    heard?: SpokenForm
  }
  drills: readonly ChunkSlotDrill[]
  imitations: readonly ImitationSentence[]
  enforcementTier?: EnforcementTier
  /** Present for `call_and_response`, which then replaces the drills and imitations. */
  exchange?: CallResponse
}

export interface FoundationExample {
  /** Word or sentence, with the part that shows the rule in square brackets: `[ph]one`. */
  target: string
  glossL1: string
  /** How this clip says it, when that is not the usual way, as in another dialect. */
  soundL1?: string
  /** Shown in the true italic of the script. */
  isItalic?: boolean
  audioUrl?: string
}

/** One rule with a few examples. L2 parts of the L1 text are in braces. */
export interface FoundationBlock {
  ruleL1: string
  enforcementTier?: EnforcementTier
  examples: readonly FoundationExample[]
}

/** Hearing a word and matching it with a spelling or with another word's sound. */
export interface SoundPickItem {
  type: 'sound_pick'
  id: string
  promptL1: string
  /** The word that is heard. It is shown only after the answer. */
  word: string
  audioUrl: string
  /** Two or three; they differ only in what the card is about. */
  options: readonly string[]
  answer: number
  /** The options are shown in the true italic of the script. */
  isItalic?: boolean
}

/** Building a sentence or word from chunks. `transform` starts from one that is given. */
export interface FoundationBuildItem extends ChunkSlotDrill {
  type: 'slot_build' | 'transform'
  /** What to change. Only for `transform`. */
  source?: string
}

export type FoundationDrillItem = SoundPickItem | FoundationBuildItem

/** Static content of one foundation card; learner state is in `FoundationLessonProgress`. */
export interface FoundationCard extends FoundationCardRef {
  /** One line on what the card settles. */
  summaryL1: string
  explanationBlocks: readonly FoundationBlock[]
  /** Where the L1 gets in the way, in one or two short sentences. */
  hebrewContrastL1: string
  drills: readonly FoundationDrillItem[]
}

export interface SpelledWord {
  text: string
  geminateIndices: readonly number[]
}

export interface HvptPair {
  id: string
  words: readonly [string, string]
  /** What each word means, where a beginner could not tell the two apart by how they are written. */
  meaningsL1?: readonly [string, string]
  /**
   * For words that are spelled alike: how each looks on screen, with the letters said long.
   * `words` then only names the two, so that each has its own clip.
   */
  spelled?: readonly [SpelledWord, SpelledWord]
  /** What to listen for or how the sound is made, in L1. It is there before the answer. */
  noteL1?: string
  /** Who says these words, if not every voice of the pack. At least two, so that they change. */
  speakerIds?: readonly string[]
  /**
   * For telling two varieties of the language apart instead of two words, which may then be the
   * same: who says each of `words`, and where that is spoken.
   */
  regions?: readonly [HvptRegion, HvptRegion]
}

export interface HvptRegion {
  labelL1: string
  speakerIds: readonly string[]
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
  /** For checks in which the word is heard. */
  audioUrl?: string
}

export interface WordExplanation {
  glossL1: string
  /** Where the sound differs from the letters, with L2 parts in braces; `null` if nowhere. */
  noteL1: string | null
  /** How the word is said, and in L1 letters. */
  heard?: SpokenForm
  /** What the word is made of, with L2 parts in braces. */
  partsL1?: string
  enforcementTier?: EnforcementTier
}

export interface SeedPack {
  /** Starter units, as they should look to a learner beginning at `now`. */
  createUnits(now: Date): LexicalUnit[]
  /** Learning metadata by unit id. */
  catalog: Readonly<Record<string, UnitLearningMetadata>>
  /** Sentence patterns in teaching order. */
  patterns: readonly SentencePatternItem[]
  /** Foundation cards in teaching order. */
  foundations: readonly FoundationCard[]
  passages: readonly ReadingPassage[]
  /**
   * Ids of words that are never looked for in a story, because the same letters mean something
   * else in some of them (`le monde` inside `tout le monde`).
   */
  unclearInStories?: readonly string[]
  /** If given, a story asks only for these words. */
  huntedInStories?: readonly string[]
  hvpt: HvptPack
  /** Reserved for probes; practice must never show them. */
  probePassages: readonly ProbePassage[]
  semanticProbeItems: readonly SemanticProbeItem[]
  /** Units checked by the onboarding diagnostic. */
  diagnosticUnitIds: readonly string[]
  /** Units to spell in a stage jump; a few of them are drawn each time. */
  spellingCheckUnitIds: readonly string[]
  /** For speakers of the language. Checks draw from these, and never ask for single letters. */
  precisionChecks?: readonly PrecisionCheck[]
  /** Speaking tasks of a stage jump, in L1. */
  speakingChecksL1: readonly string[]
  /** Lemmas a starting learner is presumed to know. */
  baselineLemmas: ReadonlySet<string>
  /** Every lemma that passages and probes may use, against which their coverage is checked. */
  knownLemmas: ReadonlySet<string>
  /** `placeholder` means the audio is only timing cues, not speech. */
  audioSource: 'edge-tts' | 'placeholder'
  /** How a target text sounds, in L1 letters. `null` when any of it is not covered. */
  transliterate?(text: string): string | null
  /** The words of a text without spaces, with their pronunciation. */
  tokenizeText?(text: string): readonly TextToken[]
  /** What a single word of a text means and how it is said, given as the text marks it. */
  explainWord?(word: string): WordExplanation | null
  /** For packs that keep a record of every clip. */
  clipInfo?(url: string): ClipInfo | null
}
