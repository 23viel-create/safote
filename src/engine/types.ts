/**
 * Language-agnostic domain types.
 *
 * Unit conventions: `*Pct` is 0–100, `*Ms` is milliseconds, `*Iso` is an ISO 8601
 * string. `LanguagePack.thresholds` ratios are 0–1.
 */

export type TextDirection = 'ltr' | 'rtl'

/** Words per minute, or characters per minute for scripts without word spacing. */
export type ReadingSpeedUnit = 'wpm' | 'cpm'

/** `automated` may only be reached through active tasks, never passive reading. */
export type MasteryStage = 'target_i_plus_1' | 'declarative' | 'automated'

/** `full` = active + receptive loop; `receptive_only` = low-energy reading and listening. */
export type SessionMode = 'full' | 'receptive_only'

export interface CognitiveThresholds {
  /** Known-token coverage band for fluency reading (0–1). */
  readonly fluencyCoverageMin: number
  readonly fluencyCoverageMax: number
  /** Known-token coverage band for i+1 reading (0–1). */
  readonly iPlusOneCoverageMin: number
  readonly iPlusOneCoverageMax: number
  /** Requirements for the `automated` stage. */
  readonly automatedRtMaxMs: number
  readonly automatedCvrtMax: number
  readonly automatedAccuracyMin: number
  /** Minimum comprehension (0–1) for a reading-speed result to count. */
  readonly comprehensionGateMin: number
}

export interface LanguagePack {
  readonly pairId: string
  /** BCP 47 codes, usable directly as an HTML `lang` value. */
  readonly l1Code: string
  readonly l2Code: string
  readonly l1Dir: TextDirection
  readonly l2Dir: TextDirection
  /** Label for the pair, written in L1. */
  readonly displayNameL1: string
  readonly readingSpeedUnit: ReadingSpeedUnit
  /** Known L1→L2 transfer traps; values for `LexicalUnit.transferTrapTag`. */
  readonly trapTags: readonly string[]
  readonly thresholds: CognitiveThresholds
  /** Splits L2 text into normalized lexical tokens, without punctuation. */
  tokenize(text: string): string[]
}

export interface LexicalUnit {
  id: string
  pairId: string
  /** Target-language form (word or multi-word chunk). */
  text: string
  /** Meaning, written in L1. */
  glossL1: string
  transferTrapTag?: string

  // FSRS memory state
  difficulty: number
  stability: number
  /** `null` until the first review. */
  lastReviewIso: string | null
  reps: number
  lapses: number

  // Automatization state
  recentRtMs: number[]
  /** `null` until there are enough RT samples. */
  meanRtMs: number | null
  /** Coefficient of variation of RT (SD / mean); `null` until there are enough samples. */
  cvrt: number | null
  stage: MasteryStage
}

export interface PhraseChunk {
  text: string
  /** Phrase text annotated with stress/intonation marks. */
  prosodyMarkup: string
  /** Position of the phrase within the passage audio. */
  startMs: number
  endMs: number
  unitIds: string[]
}

/** Open-response question, matched by concept (not multiple choice). */
export interface ComprehensionQuestion {
  id: string
  prompt: string
  /** Each inner array lists interchangeable keywords for one required concept. */
  requiredConcepts: string[][]
  /** Shown only after an attempt. */
  modelAnswer: string
}

export interface ReadingPassage {
  id: string
  pairId: string
  title: string
  /** Length in the pack's reading unit: words for `wpm`, characters for `cpm`. */
  unitCount: number
  verifiedCoveragePct: number
  audioUrl: string
  phrases: PhraseChunk[]
  shadowingSentenceIndices: number[]
  comprehensionQuestions: ComprehensionQuestion[]
}

/** Build-time guided dialogue step (Milestone 4). */
export interface DialogueNode {
  id: string
  pairId: string
  speakerPromptAudioUrl: string
  speakerPromptText: string
  goalCueL1: string
  progressiveHintChunks?: string[]
  /** Each inner array lists interchangeable keywords for one required concept. */
  requiredConcepts: string[][]
  /** Never shown to the learner before an attempt. */
  hiddenAcceptedVariants: string[]
  postAttemptExamples: { text: string; audioUrl: string }[]
  /** `null` ends the dialogue. */
  nextNodeId: string | null
}

export interface WeeklyTransferProbe {
  pairId: string
  /** Weeks since the learner started this pair (not a calendar week). */
  weekNumber: number
  dateIso: string
  unseenReadingSpeed: number
  readingSpeedUnit: ReadingSpeedUnit
  comprehensionPct: number
  semanticMeanRtMs: number
  semanticCvrt: number
  /** Syllables per minute after removing repetitions and false starts. */
  prunedSpeechRateSpm: number
  /** Mean syllables between pauses. */
  meanLengthOfRun: number
  midClausePausesPerMin: number
}

export interface DailySessionLog {
  id: string
  pairId: string
  dateIso: string
  mode: SessionMode
  completedBlocks: string[]
  durationSec: number
}
