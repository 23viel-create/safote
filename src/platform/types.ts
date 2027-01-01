import type { HvptAccuracy } from '../engine/hvpt'
import type { PassageRequest } from '../engine/passagePipeline'
import type {
  AssessmentRecord,
  DailySessionLog,
  FoundationLessonProgress,
  LetterProgress,
  LexicalUnit,
  ReadingPassage,
  SentencePatternProgress,
  SentenceRules,
  WeeklyTransferProbe,
} from '../engine/types'

/** CRUD for records belonging to a language pair. Reads never cross pairs. */
export interface PairScopedRepository<T extends { pairId: string }, K extends string | number> {
  get(pairId: string, key: K): Promise<T | undefined>
  /** All records of the pair, ordered by key. */
  list(pairId: string): Promise<T[]>
  /** Inserts or replaces, using the record's own `pairId` and key. */
  put(record: T): Promise<void>
  /** Atomic: either every record is written or none. */
  putMany(records: readonly T[]): Promise<void>
  delete(pairId: string, key: K): Promise<void>
}

/** App-global key-value settings. Prefix keys with a `pairId` for per-pair values. */
export interface SettingsRepository {
  /** The caller owns the value's type; stored data is not validated. */
  get<T>(key: string): Promise<T | undefined>
  set(key: string, value: unknown): Promise<void>
  delete(key: string): Promise<void>
}

export interface StorageService {
  /** Opens the database; rejects if local storage is unavailable. */
  init(): Promise<void>
  readonly lexicalUnits: PairScopedRepository<LexicalUnit, string>
  readonly patterns: PairScopedRepository<SentencePatternProgress, string>
  /** Only cards that were opened, practiced or marked as known. */
  readonly foundations: PairScopedRepository<FoundationLessonProgress, string>
  /** Only symbols that were introduced or tested out of. */
  readonly letters: PairScopedRepository<LetterProgress, string>
  /** What checks have established; `null` until the first result worth keeping. */
  readonly trackFloors: {
    get(pairId: string): Promise<AssessmentRecord | null>
    put(record: AssessmentRecord): Promise<void>
  }
  readonly passages: PairScopedRepository<ReadingPassage, string>
  /** Keyed by `weekNumber`. */
  readonly probes: PairScopedRepository<WeeklyTransferProbe, number>
  readonly sessionLogs: PairScopedRepository<DailySessionLog, string>
  /** Sound discrimination by contrast pair; empty until the first answer. */
  readonly hvptAccuracy: {
    get(pairId: string): Promise<HvptAccuracy>
    put(pairId: string, accuracy: HvptAccuracy): Promise<void>
  }
  readonly settings: SettingsRepository
  /** Version of the database layout. */
  readonly schemaVersion: number
  /** Every table of every language, read at one moment. Secrets, such as an API key, are left out. */
  snapshot(): Promise<StorageSnapshot>
  /**
   * Replaces the content of every table. Atomic: if anything fails, all stays as it was. Secrets
   * on the device are kept, and any in the snapshot are ignored.
   */
  replaceAll(snapshot: StorageSnapshot): Promise<void>
}

export interface StorageSnapshot {
  lexicalUnits: LexicalUnit[]
  patterns: SentencePatternProgress[]
  foundations: FoundationLessonProgress[]
  letters: LetterProgress[]
  trackFloors: AssessmentRecord[]
  passages: ReadingPassage[]
  probes: WeeklyTransferProbe[]
  sessionLogs: DailySessionLog[]
  settings: { key: string; value: unknown }[]
}

export interface BackupCounts {
  /** Words and patterns that were practiced at least once. */
  wordsStarted: number
  patternsStarted: number
  cards: number
  letters: number
  probes: number
  sessions: number
  /** All records of the language, also those without progress. */
  records: number
}

export interface BackupSummary {
  languages: readonly (BackupCounts & { pairId: string })[]
  /** Records in all tables, with settings. */
  totalRecords: number
}

/** A file that was read and found whole, but not applied. */
export interface BackupPreview {
  exportedAtIso: string
  inFile: BackupSummary
  /** What restoring would replace. */
  onDevice: BackupSummary
  /** Replaces everything with the content of the file. The app has to start again afterwards. */
  restore(): Promise<void>
}

/** Progress in all languages as one file that the user keeps. Failures are `BackupError`s. */
export interface BackupService {
  /** Hands the file to the user, and returns its name. */
  exportFile(now: Date): Promise<string>
  /** Reads and checks a file without changing anything. */
  inspect(file: Blob): Promise<BackupPreview>
}

/**
 * Plays pre-recorded audio assets. Implementations must NOT use speech synthesis,
 * and must preserve pitch at every playback rate.
 */
export interface AudioPlaybackService {
  /** Resolves once the audio is ready to play. A newer `load` rejects a pending one. */
  load(url: string): Promise<void>
  play(): Promise<void>
  /**
   * Plays only this part of the loaded audio. The end listeners fire when it is over, and
   * any other playback command replaces it.
   */
  playSegment(startMs: number, endMs: number): Promise<void>
  pause(): Promise<void>
  /** Pauses and returns to the beginning. */
  stop(): Promise<void>
  /** Persists across `load` calls. */
  setPlaybackRate(rate: number): Promise<void>
  /** Reports position in media time (independent of rate). Returns an unsubscribe function. */
  subscribeToCurrentTime(listener: (currentTimeMs: number) => void): () => void
  /** Fires when playback reaches the end of the audio or segment. Returns an unsubscribe function. */
  subscribeToEnd(listener: () => void): () => void
  /** Releases the audio and all subscriptions. A later `load` starts afresh. */
  dispose(): Promise<void>
}

export interface AudioRecording {
  /** 16-bit mono WAV at the rate of the device. */
  blob: Blob
  /** Playable with `AudioPlaybackService.load` until the recorder is disposed. */
  url: string
  durationMs: number
  /** Mono samples in −1..1 for analysis, at 16 kHz or the device's rate if that is lower. */
  pcmSamples: Float32Array
  sampleRate: number
  /**
   * What the recognizer of the browser understood, best guess first; empty if it heard no
   * words, and `null` if it was not used or could not be reached.
   */
  transcripts: Promise<readonly string[] | null>
}

export interface RecordingOptions {
  /** Called about 20 times a second while recording, with the current loudness as 0..1. */
  onLevel?: (level01: number) => void
  /** BCP 47 code. Also asks the recognizer of the browser what was said, if there is one. */
  recognizeLang?: string
}

export interface AudioRecorderService {
  /**
   * Asks for permission if needed, and resolves once sound is arriving. Like `stop`, rejects
   * with a `RecorderError`, also when disposed meanwhile.
   */
  start(options?: RecordingOptions): Promise<void>
  /** Ends the recording and releases the microphone. */
  stop(): Promise<AudioRecording>
  /** Releases the microphone and every recording made so far. */
  dispose(): Promise<void>
}

/** One attempt that is being listened to. Never rejects. */
export interface SpeechListener {
  /** Stops listening. Resolves with the guesses, or `null` when it did not work. */
  finish(): Promise<readonly string[] | null>
  cancel(): void
}

/**
 * Optional, and only online. Its text is compared softly with the words that were asked for
 * (`engine/speechMatch.ts`); it never judges how a sound was pronounced.
 */
export interface SpeechToTextService {
  isAvailable(): boolean
  listen(lang: string, track?: MediaStreamTrack): SpeechListener
}

export interface DecodedClip {
  /** Mono samples in −1..1. */
  samples: Float32Array
  sampleRate: number
}

/** Reads the samples of clips that belong to the app. Works offline from the saved files. */
export interface ClipDecoder {
  /** `null` when the clip cannot be read. */
  decode(url: string, range?: { startMs: number; endMs: number }): Promise<DecodedClip | null>
}

/** One correction of a first-language transfer error. */
export interface TransferCorrection {
  /** What the learner said, in L2. */
  said: string
  /** The natural form, in L2. */
  better: string
  /** Why, in L1, with L2 words in braces: `{depend on}`. */
  explanationL1: string
}

export interface SpeakingContext {
  /** Language codes of the active pair. */
  l1Code: string
  l2Code: string
  topic: string
  /** Traps to listen for, e.g. `depend on`. */
  focusTraps: readonly string[]
}

export const MAX_TRANSFER_CORRECTIONS = 2

/**
 * Optional runtime AI with the user's own key. It is `null` in offline mode, which is the
 * default; every feature must work without it and when any call fails. Calls reject with an
 * `AIServiceError`.
 */
export interface AIService {
  /** Sends one tiny request, the way a real one is sent, to see whether the key works. */
  checkConnection(): Promise<void>
  /** At most `MAX_TRANSFER_CORRECTIONS` items. Sends the recording to the provider. */
  getMini432Feedback(
    recording: Pick<AudioRecording, 'pcmSamples' | 'sampleRate'>,
    context: SpeakingContext,
  ): Promise<TransferCorrection[]>
  /**
   * Returns raw, unverified text in `l2Code`. Only `generateVerifiedPassage` may call this;
   * nothing it returns may be displayed directly.
   */
  generatePassageDraft(
    request: PassageRequest,
    l2Code: string,
    sentenceRules?: SentenceRules,
  ): Promise<string>
}

/** In-app screen history, so that the system Back action moves within the app. */
export interface NavigationService {
  /**
   * Returns to the first screen after a reload, which keeps the old history entries but not
   * what was in progress there. Call once, before rendering.
   */
  restart(): void
  /** State of the current entry; `null` on the first screen. */
  current(): unknown
  push(state: unknown): void
  /** Changes the current entry without adding one. */
  replace(state: unknown): void
  back(): void
  /** Starts the app again, from what is stored. */
  reload(): void
  /** Fires after Back or Forward. Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void
}

/** Whether the app is on screen, as opposed to behind another app or a phone call. */
export interface AppVisibilityService {
  /** Fires when the app leaves the screen. Returns an unsubscribe function. */
  subscribeToHidden(listener: () => void): () => void
}

/** `applying` lasts until the page is reloaded with the new version. */
export type AppUpdateStatus = 'current' | 'available' | 'applying'

export type UpdateCheckResult =
  | 'found'
  | 'current'
  | 'offline'
  | 'failed'
  /** This runtime does not update itself, such as a development server or a native build. */
  | 'unavailable'

/** New versions of the app itself. Progress and recordings are never part of one. */
export interface AppUpdateService {
  /** Looks for a new version now, and whenever the app returns to the screen or to the network. */
  start(): void
  /** Resolves once a new version is ready to be applied, or it is known that there is none. */
  check(): Promise<UpdateCheckResult>
  /** Changes to the version that is `available` and reloads once. Never call it during practice. */
  apply(): void
  getStatus(): AppUpdateStatus
  subscribe(listener: () => void): () => void
}

export type ThemePreference = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

export interface ThemeService {
  /** Available synchronously, before storage has been opened. */
  current(): ThemePreference
  /** Shows the theme and returns the one that a `system` preference resolved to. */
  apply(preference: ThemePreference): ResolvedTheme
  /** Fires when the system switches between light and dark. Returns an unsubscribe function. */
  subscribeToSystem(listener: () => void): () => void
}

/** Quiet interface sounds and a light vibration, where the device supports them. */
export interface FeedbackService {
  /** A key or button was pressed. */
  tap(): void
  /** An answer was right. */
  success(): void
  /** An answer was wrong. */
  miss(): void
  /** An exercise was completed. */
  celebrate(): void
  /** Affects sounds only, not vibration or lesson audio. */
  setSoundEnabled(isEnabled: boolean): void
  /** Silences everything, so that the microphone does not pick it up. */
  setPaused(isPaused: boolean): void
}

/** How much of the recordings is on the device, out of what the language has. */
export interface OfflineAudioTier {
  /** 1 serves stages 1-4, 2 stages 5-8 and 3 stages 9-12. */
  tier: number
  saved: number
  total: number
}

export interface OfflineAudioStatus {
  /**
   * `checking`: looking at what is there. `partial`: some clips are missing and none is on its
   * way. `paused`: a download stopped midway, see `failure`. `ready`: every clip was found on
   * the device, whole and up to date. `unavailable`: this browser or build cannot save clips.
   * `waiting`: in the queue behind another language.
   */
  state: 'checking' | 'partial' | 'waiting' | 'saving' | 'paused' | 'ready' | 'unavailable'
  saved: number
  total: number
  savedBytes: number
  totalBytes: number
  /** In order; empty until the clips were checked. */
  tiers: readonly OfflineAudioTier[]
  /** Why a download stopped. */
  failure: 'network' | 'storage_full' | null
}

/** Keeps recordings on the device: of the active language by itself, of others when asked. */
export interface OfflineAudioService {
  /**
   * Checks every clip of the language and quietly saves what is missing, unless the user cleared
   * the clips or asked the system to save data. Returns a function that stops it, though not a
   * download that the user asked for.
   */
  prepare(pairId: string): () => void
  /** Checks the languages whose status is not known yet, and downloads nothing. */
  look(pairIds: readonly string[]): Promise<void>
  /** Saves everything now, because the user asked for it. */
  download(pairId: string): Promise<void>
  /** Saves these languages one after the other. A lack of network or room ends the whole row. */
  downloadAll(pairIds: readonly string[]): Promise<void>
  /** Ends the downloads that the user asked for. What was saved stays. */
  stopAll(): Promise<void>
  /** Whether `downloadAll` is under way. */
  isSavingAll(): boolean
  /** Deletes the clips of one language, and saves none ahead until `download` is called. */
  clear(pairId: string): Promise<void>
  getStatus(pairId: string): OfflineAudioStatus
  /** Of every language that was checked. A new map with every change. */
  getStatuses(): ReadonlyMap<string, OfflineAudioStatus>
  subscribe(listener: () => void): () => void
}
