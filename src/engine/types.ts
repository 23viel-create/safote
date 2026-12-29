/**
 * Language-agnostic domain types.
 *
 * Unit conventions: every ratio is 0..1 (converted to % only for display), `*Ms` is
 * milliseconds, `*Iso` is an ISO 8601 string.
 */

export type TextDirection = 'ltr' | 'rtl'

/** Words per minute, or characters per minute for scripts without word spacing. */
export type ReadingSpeedUnit = 'wpm' | 'cpm'

/** `automated` may only be reached through active tasks, never passive reading. */
export type MasteryStage = 'target_i_plus_1' | 'declarative' | 'automated'

/**
 * Energy-matched session modes: `micro` = 1–2 min of quick retrieval,
 * `receptive_only` = 5–7 min of low-friction reading with audio,
 * `full` = 12–15 min complete loop.
 */
export type SessionMode = 'micro' | 'receptive_only' | 'full'

export interface CognitiveThresholds {
  /** Known-token coverage band for fluency reading (0–1). */
  readonly fluencyCoverageMin: number
  readonly fluencyCoverageMax: number
  /** Known-token coverage band for i+1 reading (0–1). The maximum is exclusive. */
  readonly iPlusOneCoverageMin: number
  readonly iPlusOneCoverageMax: number
  /** Requirements for the `automated` stage. */
  readonly automatedRtMaxMs: number
  readonly automatedCvrtMax: number
  readonly automatedAccuracyMin: number
  /** Minimum comprehension (0–1) for a reading-speed result to count. */
  readonly comprehensionGateMin: number
}

/** What it takes to complete each capability milestone (see `milestones.ts`). */
export interface MilestoneTargets {
  /** Units that have reached `automated` at least once. */
  readonly automatedUnits: number
  /** Relative gains over the learner's first probe (0.25 = 25%). */
  readonly readingSpeedGain: number
  readonly meanLengthOfRunGain: number
  readonly midClausePauseReduction: number
}

/** The five abilities that every language is measured by. */
export type TrackId = 'letters_sounds' | 'vocabulary' | 'patterns' | 'reading' | 'speaking'

/**
 * How far ahead a track may run. `unbounded` suits a closed body of knowledge, such as an
 * alphabet. `plus_two_stages` holds a track at what the stage after next asks for, so that no
 * ability leaves the others far behind; whatever is earned beyond that is kept for later.
 */
export type LookaheadPolicy = 'unbounded' | 'plus_two_stages'

/**
 * Evidence that a track's level is built from, and how many levels it is worth. The levels of
 * all sources add up. Every source only ever grows, so a level once earned stays.
 */
export type LevelSource =
  /** Foundation cards of the track that were mastered or marked as known. */
  | { readonly kind: 'foundations'; readonly levelsPerItem: number }
  /** Sound pairs that were told apart reliably. */
  | { readonly kind: 'sounds'; readonly levelsPerItem: number }
  /** Units and patterns that became automatic; practice earns up to half before that. */
  | { readonly kind: 'units' | 'patterns'; readonly levelsPerItem: number }
  /** Different practice passages that were read. */
  | { readonly kind: 'passages'; readonly levelsPerItem: number }
  /** Sessions with one of these blocks, up to a limit, so that volume alone cannot carry a track. */
  | {
      readonly kind: 'sessions'
      readonly blocks: readonly string[]
      readonly levelsPerItem: number
      readonly maxLevels: number
    }
  /** Best probe result; each step reached is one level. Reading speed rises along the steps. */
  | { readonly kind: 'reading_speed' | 'run_length'; readonly steps: readonly number[] }
  /** The same for word access, where speed and stability must be met in one probe. */
  | {
      readonly kind: 'word_access'
      readonly steps: readonly { readonly maxMeanRtMs: number; readonly maxCvrt: number | null }[]
    }

export interface TrackDefinition {
  readonly id: TrackId
  readonly titleL1: string
  /** What the track covers and what moves it, in plain L1. */
  readonly descriptionL1: string
  /** Levels are whole numbers from 0 to this. */
  readonly maxLevel: number
  readonly lookaheadPolicy: LookaheadPolicy
  readonly levelSources: readonly LevelSource[]
}

/** One of the 12 official titles. Stage 1 is where everyone starts. */
export interface StageDefinition {
  readonly stage: number
  readonly titleL1: string
  /** What a person at this stage can do, in plain L1. */
  readonly summaryL1: string
  /**
   * Track levels it takes to REACH the stage; never lower than the stage before. 0 means the
   * track is not part of the picture yet.
   */
  readonly requiredTrackLevels: Readonly<Record<TrackId, number>>
}

/** `skipped_known` counts like `mastered` towards a level, but was never shown in a drill. */
export type FoundationStatus = 'unseen' | 'studied' | 'mastered' | 'skipped_known'

/** Learner state of one foundation card; its content is static and lives in the seed pack. */
export interface FoundationLessonProgress {
  id: string
  pairId: string
  status: FoundationStatus
  /** Completed micro-drills. */
  attempts: number
  /** 0–1; `null` before the first drill. */
  bestAccuracy: number | null
  updatedAtIso: string
}

/** What the engine has to know about a foundation card. */
export interface FoundationCardRef {
  readonly id: string
  readonly trackId: TrackId
  /** Track level that the card helps to reach. */
  readonly targetTrackLevel: number
  /** Position in the whole course. */
  readonly order: number
  readonly titleL1: string
  /** What the card explains, as `kind:id` (see `foundations.ts`). */
  readonly relatedTags: readonly string[]
}

/** What today's plan concentrates on (see `conductor.ts`). */
export type FocusId =
  | 'reviews'
  | 'probe'
  | 'foundations'
  | 'patterns'
  | 'words'
  | 'retrieval'
  | 'sounds'
  | 'reading'
  | 'speaking'

export type PlanStepKind =
  | 'foundation'
  | 'words'
  | 'patterns'
  | 'reading'
  | 'shadowing'
  | 'speaking'

export interface FocusContext {
  /** Stage that the focus leads towards; `null` if no further stage asks for it. */
  nextStage: number | null
  /** Reviews that are due. */
  dueCount: number
  /** The track in focus, if it holds the next stage back. */
  blocking: { titleL1: string; level: number; requiredLevel: number } | null
  /** Another track that is already past the current stage. */
  ahead: { titleL1: string; stage: number } | null
  /** Title of the foundation card in focus. */
  cardTitleL1: string | null
}

/** Everything the conductor says, in L1. The engine holds no wording. */
export interface CoachCopy {
  readonly focus: Readonly<
    Record<FocusId, (context: FocusContext) => { headlineL1: string; rationaleL1: string }>
  >
  readonly stepLabels: Readonly<Record<PlanStepKind, string>>
  /** Three to six words on why an item was chosen. */
  readonly reasons: {
    readonly unitDue: string
    readonly unitTrap: string
    readonly unitNew: string
    readonly unitUntested: string
    readonly patternDue: string
    patternBridge(nextStage: number | null): string
    foundation(nextStage: number | null): string
    readonly soundWeak: string
    readonly soundRotation: string
    readonly passageNew: string
    readonly passageAgain: string
  }
}

/**
 * `audio_first_transliteration_fade` introduces an unfamiliar script by ear, with a
 * transliteration that is withdrawn; `native_only` shows the target script from the start.
 */
export type ScriptPolicy = 'native_only' | 'audio_first_transliteration_fade'

export interface PacerSpeedRange {
  readonly min: number
  readonly max: number
  readonly step: number
  readonly initial: number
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
  readonly scriptPolicy: ScriptPolicy
  readonly readingSpeedUnit: ReadingSpeedUnit
  /** Known L1→L2 transfer traps; values for `LexicalUnit.transferTrapTag`. */
  readonly trapTags: readonly string[]
  /** Trap tags that show up in speech, for self-check reminders; most relevant first. */
  readonly spokenTrapTags: readonly string[]
  /** Adjustable pace of the silent-reading pacer, in `readingSpeedUnit`. */
  readonly pacerSpeed: PacerSpeedRange
  readonly thresholds: CognitiveThresholds
  readonly milestoneTargets: MilestoneTargets
  /** All five tracks, in the order they are shown. */
  readonly tracks: readonly TrackDefinition[]
  /** Stages 1 to 12, in order. */
  readonly stages: readonly StageDefinition[]
  readonly coachCopy: CoachCopy
  /** Splits L2 text into tokens in reading order, preserving case. */
  tokenize(text: string): string[]
  /** Maps a token to its normalized dictionary form; must be deterministic. */
  lemmatize(token: string): string
  /** Tokens that carry no lexical load (e.g. numbers) and are left out of coverage. */
  isIgnorableToken?(token: string): boolean
}

export interface FsrsState {
  /** 0 until the first review. */
  difficulty: number
  /** Current stability in days, including implicit reading credit; 0 until the first review. */
  stability: number
  /** Stability right after the last active review: the base that caps implicit credit. */
  activeStability: number
  /** Last active review; `null` until the first. Implicit credit never moves it. */
  lastReviewIso: string | null
  reps: number
  lapses: number
}

export interface LexicalUnit {
  id: string
  pairId: string
  /** Target-language form (word or multi-word chunk). */
  text: string
  /** Meaning, written in L1. */
  glossL1: string
  transferTrapTag?: string
  /** When Errorless Intro was passed; `null` bars the unit from active drills. */
  introducedAtIso: string | null

  fsrs: FsrsState

  // Automatization state, written by active tasks only
  /** Rolling window of valid reaction times from correct responses, oldest first. */
  recentRtMs: number[]
  /** Rolling window of active-task outcomes, oldest first. */
  recentOutcomes: boolean[]
  /** `null` until there are enough RT samples. */
  meanRtMs: number | null
  /** Coefficient of variation of RT (SD / mean); `null` until there are enough samples. */
  cvrt: number | null
  stage: MasteryStage
  /** First time the unit reached `automated`; kept even if a lapse demotes it later. */
  firstAutomatedIso: string | null
}

/** Ways to practice a sentence pattern. `call_and_response` has no exercise yet. */
export type PatternKind = 'chunk_slot' | 'elicited_imitation' | 'call_and_response'

/** Learner state of one sentence pattern; its content is static and lives in the seed pack. */
export interface SentencePatternProgress {
  id: string
  pairId: string
  /** When Errorless Pattern Intro was passed; `null` bars the pattern from active drills. */
  introducedAtIso: string | null
  stage: MasteryStage
  fsrs: FsrsState
  /** Rolling window of outcomes from active drills, oldest first. */
  recentOutcomes: boolean[]
  /** First time the pattern reached `automated`; kept even if a lapse demotes it later. */
  firstAutomatedIso: string | null
}

export interface PhraseChunk {
  text: string
  /** Meaning of the phrase, written in L1. */
  glossL1: string
  /** Phrase text with each stressed syllable between asterisks: `she de*ci*ded`. */
  prosodyMarkup: string
  /** Position of the phrase within the passage audio. */
  startMs: number
  endMs: number
  unitIds: string[]
}

/** Open-response question, matched by concept (not multiple choice). */
export interface ComprehensionQuestion {
  id: string
  /** Written in L1. */
  prompt: string
  /** Each inner array lists interchangeable L2 keywords for one expected concept. */
  expectedConcepts: string[][]
  /** Shown only after an attempt. */
  modelAnswer: string
}

export interface ReadingPassage {
  id: string
  pairId: string
  title: string
  /** Length in the pack's reading unit: words for `wpm`, characters for `cpm`. */
  unitCount: number
  /** Known-token coverage (0–1) from the lexical verifier. */
  verifiedCoverage: number
  audioUrl: string
  phrases: PhraseChunk[]
  /** Sentences for Micro-Shadowing, as indices into `splitSentences(phrases)`. */
  shadowingSentenceIndices: number[]
  /** Task for Mini-4/3/2, written in L1. */
  speakingPromptL1: string
  /** Brief L2 keywords that trigger recall; never full sentences to read aloud. */
  speakingCues: string[]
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

/** A text for measuring unassisted silent reading. It has no audio, glosses or cues. */
export interface ProbePassage {
  id: string
  title: string
  /** Paragraphs in reading order. */
  paragraphs: readonly string[]
  /** Length in the pack's reading unit. */
  unitCount: number
  verifiedCoverage: number
  comprehensionQuestions: ComprehensionQuestion[]
}

/** A metric is `null` when it could not be measured; it is never estimated or zeroed. */
export interface WeeklyTransferProbe {
  pairId: string
  /** Position in the learner's series of probes: 0 is the baseline. */
  weekNumber: number
  dateIso: string
  passageId: string
  /** False if the passage was shown too recently, so its speed must not count. */
  isPassageUnseen: boolean
  /** Counts only if comprehension passed; see `countsForReading`. */
  unseenReadingSpeed: number | null
  readingSpeedUnit: ReadingSpeedUnit
  comprehensionRatio: number
  semanticMeanRtMs: number | null
  semanticCvrt: number | null
  /** Syllables per minute after removing repetitions and false starts. */
  prunedSpeechRateSpm: number | null
  /** Mean syllables between pauses. */
  meanLengthOfRun: number | null
  midClausePausesPerMin: number | null
}

/** Text generated for the learner, stored only after passing the coverage verifier. */
export interface CustomPassage {
  id: string
  topic: string
  text: string
  verifiedCoverage: number
  createdIso: string
}

export interface DailySessionLog {
  id: string
  pairId: string
  dateIso: string
  mode: SessionMode
  completedBlocks: string[]
  durationSec: number
  /** Position on the 12-stage scale when the session began. Absent in older logs. */
  stageBefore?: number
  /** Position on the former 0-5 scale, which cannot be compared. Kept in old logs, never read. */
  levelBefore?: number
}
