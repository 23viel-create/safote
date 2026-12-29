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

export type Level = 0 | 1 | 2 | 3 | 4 | 5

/**
 * One step of a pack's 0-5 scale. The gates say what it takes to REACH the level, and never
 * get easier from one level to the next. `null` (or 0 for a count) means not required yet.
 */
export interface LevelDefinition {
  readonly level: Level
  readonly titleL1: string
  /** What a person at this level can do, in plain L1. */
  readonly summaryL1: string
  /** Units and patterns that became automatic at least once. */
  readonly automatedUnitsTarget: number
  readonly masteredPatternsTarget: number
  /** On an unseen text, in `readingSpeedUnit`; counts only with the comprehension below. */
  readonly minReadingSpeed: number | null
  readonly minComprehensionRatio: number | null
  /** Speed and stability of word access, met together in one probe. */
  readonly maxMeanRtMs: number | null
  readonly maxCvrt: number | null
  /** Mean length of run, in syllables. */
  readonly minMlr: number | null
}

export type RequirementId = 'words' | 'patterns' | 'reading' | 'retrieval' | 'speaking'

/** What today's plan concentrates on (see `conductor.ts`). */
export type FocusId =
  | 'reviews'
  | 'probe'
  | 'patterns'
  | 'words'
  | 'retrieval'
  | 'sounds'
  | 'reading'
  | 'speaking'

export type PlanStepKind = 'words' | 'patterns' | 'reading' | 'shadowing' | 'speaking'

export interface FocusContext {
  /** Level that the focus leads towards; `null` if no further level asks for it. */
  nextLevel: Level | null
  /** Reviews that are due. */
  dueCount: number
}

/** Everything the level scale and the conductor say, in L1. The engine holds no wording. */
export interface CoachCopy {
  readonly requirementLabels: Readonly<Record<RequirementId, string>>
  /** What the measured abilities should look like, without numbers. */
  readonly requirementTargets: Readonly<Record<'reading' | 'retrieval' | 'speaking', string>>
  countOf(current: number, target: number): string
  /** How far a measured ability is from its gate, in words; `null` if never measured. */
  closeness(ratio01: number | null): string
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
    patternBridge(nextLevel: Level | null): string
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
  /** Levels 0 to 5, in order. */
  readonly levelScale: readonly LevelDefinition[]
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
  /** Position on the 0-5 scale when the session began. Absent in logs from before the scale. */
  levelBefore?: number
}
