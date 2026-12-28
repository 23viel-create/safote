import type {
  DailySessionLog,
  LexicalUnit,
  ReadingPassage,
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
  readonly passages: PairScopedRepository<ReadingPassage, string>
  /** Keyed by `weekNumber`. */
  readonly probes: PairScopedRepository<WeeklyTransferProbe, number>
  readonly sessionLogs: PairScopedRepository<DailySessionLog, string>
  readonly settings: SettingsRepository
}

/**
 * Plays pre-recorded audio assets. Implementations must NOT use speech synthesis,
 * and must preserve pitch at every playback rate.
 */
export interface AudioPlaybackService {
  /** Resolves once the audio is ready to play. A newer `load` rejects a pending one. */
  load(url: string): Promise<void>
  play(): Promise<void>
  pause(): Promise<void>
  /** Pauses and returns to the beginning. */
  stop(): Promise<void>
  /** Persists across `load` calls. */
  setPlaybackRate(rate: number): Promise<void>
  /** Reports position in media time (independent of rate). Returns an unsubscribe function. */
  subscribeToCurrentTime(listener: (currentTimeMs: number) => void): () => void
  /** Fires when playback reaches the end. Returns an unsubscribe function. */
  subscribeToEnd(listener: () => void): () => void
  /** Releases the audio and all subscriptions. A later `load` starts afresh. */
  dispose(): Promise<void>
}

export interface AudioRecording {
  blob: Blob
  durationMs: number
}

/** Interface stub for Milestone 3. */
export interface AudioRecorderService {
  isAvailable(): boolean
  start(): Promise<void>
  stop(): Promise<AudioRecording>
}

/**
 * Optional. For soft keyword/concept matching in guided dialogues ONLY —
 * never for scoring pronunciation.
 */
export interface SpeechToTextService {
  isAvailable(): boolean
  start(lang: string): Promise<void>
  /** Stops listening and returns the transcript. */
  stop(): Promise<string>
}

/**
 * Optional runtime AI (future BYOK or proxy). The service is `null` in offline mode,
 * which is the default; every feature must work without it.
 */
export interface AIService {
  isConfigured(): boolean
}
