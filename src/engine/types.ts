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
  /** Symbols of the script that were mastered or tested out of. */
  | { readonly kind: 'letters'; readonly levelsPerItem: number }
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
  /** What a check has to show for the stage's level in a measured skill. */
  readonly assessmentGate: AssessmentGate
}

export interface AssessmentGate {
  /** Word access: both must be met in one check. */
  readonly maxMeanRtMs: number
  readonly maxCvrt: number
  /** Unseen reading, in the pack's `readingSpeedUnit`. */
  readonly minReadingSpeed: number
  /** Speech: mean syllables between pauses, and pauses within clauses per minute. */
  readonly minRunLength: number
  readonly maxPausesPerMin: number
}

/** A level shown in a check rather than earned in practice. */
export interface TrackFloor {
  /** Whole level the check raised the track to. */
  level: number
  /** Score earned in practice at that moment; everything earned later builds on the floor. */
  earnedScore: number
  assessedAtIso: string
}

/** What checks have established in one language. Floors only ever rise. */
export interface AssessmentRecord {
  pairId: string
  floors: Partial<Record<TrackId, TrackFloor>>
  /** The latest stage jump that did not succeed; `null` once a jump has. */
  failedJump: { nextStage: number; atIso: string; remainingTracks: TrackId[] } | null
}

/** One sound of a symbol, or one job it does in a word. */
export interface SymbolRole {
  readonly soundLabelL1: string
  readonly whenL1: string
  /** Anchor word, with the symbol in square brackets: `[c]at`. */
  readonly exampleWord: string
  readonly exampleGlossL1: string
  /** How this clip says the word, when that is not the usual way, as in another dialect. */
  readonly exampleSoundL1?: string
  readonly audioUrl: string
  /**
   * Symbols that would complete the word to another one that sounds the same, as `y` does in
   * `b[i]te`. They are never offered as wrong answers.
   */
  readonly alsoFitIds?: readonly string[]
  /** The word in the script, when `exampleWord` is its pronunciation. */
  readonly exampleScript?: string
  /** What the marked part is easily mixed up with, offered first among the wrong answers. */
  readonly rivals?: readonly string[]
  /** More words for practice, so that drills test the rule and not one word. */
  readonly moreWords?: readonly {
    readonly word: string
    readonly audioUrl: string
    readonly alsoFitIds?: readonly string[]
    readonly rivals?: readonly string[]
    readonly glossL1?: string
    readonly script?: string
  }[]
}

/** A letter, a letter combination, or any other unit of a script. */
export interface ScriptSymbol {
  readonly id: string
  readonly groupId: string
  readonly order: number
  /** Main form, e.g. a capital letter. */
  readonly glyph: string
  /** The other form of the pair, e.g. a small letter. */
  readonly secondaryGlyph?: string
  /** Further forms, e.g. by position in the word. */
  readonly forms?: readonly {
    readonly labelL1: string
    readonly glyph: string
    /** What to notice about this form, in L1. */
    readonly noteL1?: string
    /** Shown in the true italic of the script, where the same character may change its shape. */
    readonly isItalic?: boolean
    /** An italic that looks like another letter. It is matched with the upright form in drills. */
    readonly isTrap?: boolean
  }[]
  /** Which of `rowFamilies` it belongs to. A symbol without one is a tile. */
  readonly rowFamilyId?: string
  /** The sound of the whole row, in one or two L1 letters. */
  readonly rowLabelL1?: string
  /** Characters that readers treat as this symbol, such as the same letter with a mark. */
  readonly variants?: readonly string[]
  readonly nameL1: string
  readonly roles: readonly SymbolRole[]
  /** One line on where the L1 gets in the way, with L2 parts in braces. */
  readonly hebrewContrastL1: string
  /** Ids of symbols that are easily taken for this one. */
  readonly confusableWith?: readonly string[]
}

export interface ScriptGroup {
  readonly id: string
  readonly titleL1: string
  readonly descriptionL1: string
  readonly order: number
  /** Question for matching two forms of a symbol. Without it the group has no such drill. */
  readonly formPromptL1?: string
  /** Everything else rests on this group, so a strong spelling check passes it as a whole. */
  readonly isBasic?: boolean
  /** Digits: called so in L1, written from left to right, and not part of a check of letters. */
  readonly isNumerals?: boolean
  /** What one symbol is called in L1, with its article, where it is no letter. */
  readonly symbolNounL1?: string
}

/** Wording in L1 for the screens about the script. */
export interface ScriptCopy {
  /** Name of the tab, in one short word. */
  readonly tabL1: string
  readonly titleL1: string
  readonly introL1: string
  readonly practiceL1: string
  readonly backL1: string
  /** What is missing from a word in a spelling drill: `האותיות החסרות`. */
  readonly missingL1: string
  readonly spellingL1: string
  readonly spellingTitleL1: string
}

/** How the target language is written, whatever the script. */
export interface ScriptSystem {
  readonly groups: readonly ScriptGroup[]
  readonly symbols: readonly ScriptSymbol[]
  /** Foundation cards that teach nothing beyond the basic groups. */
  readonly basicCardIds: readonly string[]
  /**
   * For a connected script: letters that do not join the one after them. Its presence means
   * that letters join, so a word taken apart has to keep the shapes it had as a whole.
   */
  readonly nonJoiningLetters?: string
  /** Marks that writers usually leave out, so that a typed answer is right without them. */
  readonly optionalMarks?: string
  /**
   * Letters that sound the same, so that writers mix them up: each string is one such set, with
   * the usual spelling first. In answers they count as one letter.
   */
  readonly equivalentLetters?: readonly string[]
  /** Drills offer the whole word in each spelling, and never ask for a few letters of it. */
  readonly answersWithWholeWords?: boolean
  /** For `abugida_matrix`: what heads each column, in the order of the `forms` of a symbol. */
  readonly rowHeadsL1?: readonly string[]
  /** For `abugida_matrix`: symbols built alike, whose forms change in the same way. */
  readonly rowFamilies?: readonly {
    readonly id: string
    readonly titleL1: string
    readonly noteL1: string
  }[]
  /** What the symbols are called on screen, for a script without letters. */
  readonly copyL1?: ScriptCopy
}

export type LetterStatus = 'unseen' | 'introduced' | 'mastered' | 'tested_out'

/** Learner state of one symbol; its content is static and lives in the pack. */
export interface LetterProgress {
  id: string
  pairId: string
  status: LetterStatus
  attempts: number
  correctCount: number
  /** Rolling window, oldest first. */
  recentOutcomes: boolean[]
  updatedAtIso: string
}

/**
 * `skipped_known` and `tested_out` count like `mastered` towards a level. The first is the
 * learner's word for it, the second follows from a check.
 */
export type FoundationStatus = 'unseen' | 'studied' | 'mastered' | 'skipped_known' | 'tested_out'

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

/** Why a track did not pass in a check. */
export type AssessmentMiss =
  | 'accuracy'
  | 'speed'
  | 'steadiness'
  | 'comprehension'
  | 'run_length'
  | 'pauses'
  /** Nothing reliable to judge: skipped, too little speech, or a text seen before. */
  | 'not_measured'

/** Everything the conductor says, in L1. The engine holds no wording. */
export interface CoachCopy {
  readonly focus: Readonly<
    Record<FocusId, (context: FocusContext) => { headlineL1: string; rationaleL1: string }>
  >
  readonly stepLabels: Readonly<Record<PlanStepKind, string>> & {
    /** In place of `reading`, when the passage is a dialogue. */
    readonly dialogue?: string
  }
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
  readonly assessment: {
    /** What a stage jump tests in each track, short enough to stand in a list. */
    readonly testedTracks: Readonly<Record<TrackId, string>>
    /** One or two calm sentences on what remains in the track. */
    remaining(trackId: TrackId, miss: AssessmentMiss): string
  }
}

/**
 * `audio_first_transliteration_fade` introduces an unfamiliar script by ear, with a
 * transliteration that is withdrawn; `native_only` shows the target script from the start.
 */
export type ScriptPolicy = 'native_only' | 'audio_first_transliteration_fade'

/** Interface sentences that depend on the target language, in L1. */
export interface PackUiCopy {
  /** Which language to answer open questions in. */
  readonly answerHintL1: string
  /** Which language to speak in a free speaking check. */
  readonly speakHintL1: string
  /** What the marked parts mean when a sentence is imitated aloud. */
  readonly stressHintL1: string
  /** First-run note for a language that most people start without being able to read. */
  readonly newScriptNoteL1?: string
  /** For someone who can read it already. */
  readonly knowsScriptLabelL1?: string
  /** Why the transliteration of a word is gone. */
  readonly cutoffNoteL1?: string
  /** Hints for the three passes of a text whose stress marks fade. */
  readonly passHintsL1?: Readonly<Record<1 | 2 | 3, string>>
  /** Names of the varieties of the target language that clips are labelled with, by `dialect`. */
  readonly dialectNamesL1?: Readonly<Record<string, string>>
  /** Asks which variety a speaker uses, where it is not a matter of place. */
  readonly regionQuestionL1?: string
  /** Shown while any clip is a synthetic placeholder: in settings, and in short beside clips. */
  readonly draftAudioNoticeL1?: string
  readonly draftAudioBadgeL1?: string
}

/**
 * `silent_letter_fade`: silent letters start lighter and end like all the others.
 * `gemination_fade`: letters said long, which print does not show, start with a mark that fades.
 */
export type OrthographyAid = 'none' | 'silent_letter_fade' | 'gemination_fade'

/**
 * `cards`: every symbol is a tile. `abugida_matrix`: a symbol is a row, with one of its `forms`
 * for each vowel, and rows of the same build stand together.
 */
export type ScriptLayout = 'cards' | 'abugida_matrix'

/** How `splitSentences` finds the end of a sentence in this language. */
export interface SentenceRules {
  /**
   * `marked`: nothing in print ends a sentence, as in Thai, so the phrases say it themselves
   * (`PhraseChunk.endsSentence`) and punctuation is ignored. Absent means `punctuation`.
   */
  boundaries?: 'punctuation' | 'marked'
  /** Signs that end a sentence here but not elsewhere, such as the Greek question mark `;`. */
  terminators?: string
  /** Signs that may follow the end of a sentence here but not elsewhere, such as `»`. */
  closers?: string
}

/**
 * `fading_word_spaces`: the script is printed without spaces, and the words of a text stand
 * apart at first, less so in the second reading pass, and not at all in the third.
 */
export type SpacingAid = 'none' | 'fading_word_spaces'

/** `fading_ruby`: the pronunciation stands above a word until the word is read without it. */
export type RubyAid = 'none' | 'fading_ruby'

/** Letters of a word, with the pronunciation above them if they need one. */
export interface RubyPart {
  text: string
  ruby?: string
}

/** One word or punctuation mark of a text that is printed without spaces. */
export interface TextToken {
  surface: string
  /** Pronunciation in the target language's own letters, as a dictionary gives it. */
  ruby?: string
  /** Where only some letters of the word need it: the word in parts, each with its own. */
  rubyParts?: readonly RubyPart[]
  /** The unit that the word belongs to. */
  unitId?: string
  /** How it is said in this place, where that differs from `ruby`. */
  spoken?: string
}

/** What is really said in fast everyday speech, next to the standard spelling. */
/**
 * How much a deviation from the norm matters, in a pack for native speakers: an error to unlearn,
 * a matter of register, or a form that is right although people "correct" it.
 */
export type EnforcementTier = 'red_flag' | 'register_upgrade' | 'myth_ok'

export interface SpokenForm {
  /** The dictionary's pronunciation, when `spoken` is a pronunciation and differs from it. */
  standard?: string
  /** As it is said, spelled the way people write it when they imitate speech. */
  spoken: string
  /** How that sounds, in L1 letters. */
  soundL1: string
  /** Its length and melody in a few words, for languages where these tell words apart. */
  noteL1?: string
  /** The common deviation, for contrast. Only in packs for native speakers. */
  avoid?: string
  /** The same in each variety of the language, where they differ. See `variantsFromStage`. */
  variants?: readonly SpokenVariant[]
}

export interface SpokenVariant {
  labelL1: string
  soundL1: string
}

/**
 * `progressive_fade`: texts carry a mark on each stressed vowel, and it goes away from one
 * reading pass to the next, because ordinary print has none.
 */
export type StressPolicy = 'none' | 'progressive_fade'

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
  /** Direction of the target script. Text, inputs, tiles and the reading pacer follow it. */
  readonly targetDir: TextDirection
  /** CSS class that sets a bundled font for a script the interface fonts do not cover. */
  readonly targetFontClass?: string
  /** Label for the pair, written in L1. */
  readonly displayNameL1: string
  readonly scriptPolicy: ScriptPolicy
  /**
   * First stage whose checks use the target script. Before it, words in checks are heard, and
   * no probe is offered, because a probe begins with reading. Absent means from the start.
   */
  readonly scriptChecksFromStage?: number
  /** From this stage on, texts come without a transliteration. Absent if there never is one. */
  readonly transliterationUntilStage?: number
  /** Absent means `none`. */
  readonly stressPolicy?: StressPolicy
  /** How written letters without a sound are shown while they are new. Absent means `none`. */
  readonly orthographyAid?: OrthographyAid
  /** How the script screen arranges the symbols. Absent means `cards`. */
  readonly scriptLayout?: ScriptLayout
  /** Support for a script without spaces between words. Absent means `none`. */
  readonly spacingAid?: SpacingAid
  /** Printed without spaces, also if the pack adds none for beginners. */
  readonly isUnspaced?: boolean
  /** What ends a sentence, where the signs that all languages share are not enough. */
  readonly sentenceRules?: SentenceRules
  /** From this stage on, listening help tells the varieties of the language apart. */
  readonly variantsFromStage?: number
  /** Pronunciation above words that are new. Absent means `none`. */
  readonly rubyAid?: RubyAid
  /** Words, in small letters and without marks, that mean something else when stressed elsewhere. */
  readonly stressHomographs?: readonly string[]
  /**
   * Missing letters are chosen on the screen, for a script that the phone may have no keyboard
   * for. Always so while a script is being introduced.
   */
  readonly usesLetterBank?: boolean
  /** The target language is the learner's own: there are habits to change, and nothing to translate. */
  readonly isNativeUpgrade?: boolean
  /** Reflex drills tell how long a right answer took. It counts for nothing. */
  readonly showResponseLatency?: boolean
  /** Seconds for the three rounds of telling one text again. Absent means 90, 60 and 45. */
  readonly speakingRoundSeconds?: readonly [number, number, number]
  readonly uiCopy: PackUiCopy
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
  readonly scriptSystem: ScriptSystem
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
  /** Difficulty, from 1; new units are introduced in this order. Absent means 1. */
  tier?: number
  /** First time the unit reached `automated`; kept even if a lapse demotes it later. */
  firstAutomatedIso: string | null
  /**
   * Successful recalls from the target script, for packs that fade a transliteration. Absent
   * until the unit was first recognized by ear. Only grows (see `transliteration.ts`).
   */
  nativeScriptRecalls?: number
}

/** Ways to practice a sentence pattern. */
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
  /** Time allowed for a reply in `call_and_response`. Absent before the first timed reply. */
  latencyTargetMs?: number
  /** Fastest correct reply so far. */
  bestLatencyMs?: number
}

export interface PhraseChunk {
  /** Who says it, in a dialogue: a short label in L1. */
  speakerL1?: string
  text: string
  /** How it sounds, in L1 letters, for a script that is still new. */
  transliterationL1?: string
  /** Meaning of the phrase, written in L1. */
  glossL1: string
  /** Phrase text with each stressed syllable between asterisks: `she de*ci*ded`. */
  prosodyMarkup: string
  /** Position of the phrase within the passage audio. */
  startMs: number
  endMs: number
  unitIds: string[]
  /** Positions of letters in `text` that are not heard. */
  silentIndices?: number[]
  /** Positions of letters in `text` that are said long, where the spelling does not show it. */
  geminateIndices?: number[]
  /** Only where speech and spelling part ways. */
  heard?: SpokenForm
  enforcementTier?: EnforcementTier
  /** The last phrase of a sentence. Only where `SentenceRules.boundaries` is `marked`. */
  endsSentence?: boolean
  /** The same text word by word, for a script without spaces. */
  tokens?: readonly TextToken[]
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

/**
 * Finding the sentence of a story that proves something. Answered inside the text, so it can be
 * graded without a word of open writing.
 */
export interface LocateSentenceCheck {
  type: 'locate_sentence'
  id: string
  /** Written in L1. */
  prompt: string
  /** Position in `splitSentences(passage.phrases)`. */
  correctSentenceIndex: number
}

/** One short question about the meaning of a story, with three plausible answers in L1. */
export interface MeaningChoiceCheck {
  type: 'meaning_choice'
  id: string
  /** Written in L1. */
  prompt: string
  options: readonly string[]
  correctIndex: number
  /** One sentence shown after the answer. */
  explanationL1: string
}

/** What a pack writes for each story. The hunt for a word is made by the engine instead. */
export type StoryCheck = LocateSentenceCheck | MeaningChoiceCheck

export interface ReadingPassage {
  id: string
  pairId: string
  /** A short exchange to hear and re-enact. It is never read silently and earns no reading level. */
  kind?: 'dialogue'
  /** First stage at which the passage is offered. Absent means from the start. */
  fromStage?: number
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
  /** One of each kind for a story; none for a dialogue or a generated text. */
  comprehensionQuestions: readonly StoryCheck[]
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
  /** Asked instead of the open questions: fine points of meaning, for speakers of the language. */
  nuanceChecks?: readonly MeaningChoiceCheck[]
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
