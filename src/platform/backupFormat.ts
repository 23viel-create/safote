import type { BackupCounts, BackupSummary, StorageSnapshot } from './types'

/** Version of the file's own layout. The data inside follows the schema of the database. */
const FORMAT = 'safote-backup'
const FORMAT_VERSION = 1

export type BackupProblem =
  | 'too_large'
  | 'not_json'
  /** Readable, but not something this app has written. */
  | 'not_backup'
  /** Written by a later version of the app. */
  | 'newer_version'
  /** A record is missing, malformed or appears twice. */
  | 'damaged'
  | 'storage_failed'

export class BackupError extends Error {
  readonly reason: BackupProblem
  /** Short technical form, such as `damaged (lexicalUnits[3].fsrs.reps)`. */
  readonly code: string

  constructor(reason: BackupProblem, detail = '', cause?: unknown) {
    const code = detail ? `${reason} (${detail})` : reason
    super(code, { cause })
    this.name = 'BackupError'
    this.reason = reason
    this.code = code
  }
}

/** Throws with the path of the first value that does not fit. */
type Check = (value: unknown, path: string) => void

const fail = (path: string): never => {
  throw new BackupError('damaged', path)
}
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const matches =
  (test: (value: unknown) => boolean): Check =>
  (value, path) => {
    if (!test(value)) fail(path)
  }
const text = matches((value) => typeof value === 'string')
const name = matches((value) => typeof value === 'string' && value.length > 0)
const flag = matches((value) => typeof value === 'boolean')
const amount = matches((value) => typeof value === 'number' && Number.isFinite(value) && value >= 0)
const count = matches((value) => Number.isInteger(value) && (value as number) >= 0)
const ratio = matches((value) => typeof value === 'number' && value >= 0 && value <= 1)
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$/
const iso = matches(
  (value) => typeof value === 'string' && ISO.test(value) && !Number.isNaN(Date.parse(value)),
)
/** Recordings are only ever loaded from the app itself. */
const audioPath = matches((value) => typeof value === 'string' && /^\/audio\/[^\\]*$/.test(value))
const oneOf = (...values: readonly unknown[]) => matches((value) => values.includes(value))

const orNull =
  (check: Check): Check =>
  (value, path) => {
    if (value !== null) check(value, path)
  }
const optional =
  (check: Check): Check =>
  (value, path) => {
    if (value !== undefined) check(value, path)
  }
const list =
  (check: Check): Check =>
  (value, path) => {
    if (!Array.isArray(value)) return fail(path)
    value.forEach((item, i) => check(item, `${path}[${i}]`))
  }
const mapOf =
  (check: Check): Check =>
  (value, path) => {
    if (!isRecord(value)) return fail(path)
    for (const [key, item] of Object.entries(value)) check(item, `${path}.${key}`)
  }
/** Fields that are not listed are kept as they are: older records may carry some. */
const shape =
  (fields: Record<string, Check>): Check =>
  (value, path) => {
    if (!isRecord(value)) return fail(path)
    for (const [key, check] of Object.entries(fields)) check(value[key], `${path}.${key}`)
  }

const fsrs = shape({
  difficulty: amount,
  stability: amount,
  activeStability: amount,
  lastReviewIso: orNull(iso),
  reps: count,
  lapses: count,
})
const mastery = oneOf('target_i_plus_1', 'declarative', 'automated')
const trackId = oneOf('letters_sounds', 'vocabulary', 'patterns', 'reading', 'speaking')

const spokenForm = shape({
  spoken: text,
  soundL1: text,
  standard: optional(text),
  noteL1: optional(text),
  variants: optional(list(shape({ labelL1: text, soundL1: text }))),
})

/** Backups from before the stories had typed checks hold open questions. */
const storyCheck: Check = (value, path) => {
  const type = isRecord(value) ? value.type : undefined
  shape({ id: name, prompt: text })(value, path)
  if (type === undefined) shape({ expectedConcepts: list(list(text)), modelAnswer: text })(value, path)
  else if (type === 'locate_sentence') shape({ correctSentenceIndex: count })(value, path)
  else if (type === 'meaning_choice') {
    shape({ options: list(text), correctIndex: count, explanationL1: text })(value, path)
  } else fail(`${path}.type`)
}

/** What a record of each table must hold for the app to work with it. */
const RECORDS: Record<keyof StorageSnapshot, Check> = {
  lexicalUnits: shape({
    id: name,
    pairId: name,
    text: name,
    glossL1: text,
    transferTrapTag: optional(text),
    introducedAtIso: orNull(iso),
    fsrs,
    recentRtMs: list(amount),
    recentOutcomes: list(flag),
    meanRtMs: orNull(amount),
    cvrt: orNull(amount),
    stage: mastery,
    tier: optional(count),
    firstAutomatedIso: orNull(iso),
    nativeScriptRecalls: optional(count),
  }),
  patterns: shape({
    id: name,
    pairId: name,
    introducedAtIso: orNull(iso),
    stage: mastery,
    fsrs,
    recentOutcomes: list(flag),
    firstAutomatedIso: orNull(iso),
    latencyTargetMs: optional(amount),
    bestLatencyMs: optional(amount),
  }),
  foundations: shape({
    id: name,
    pairId: name,
    status: oneOf('unseen', 'studied', 'mastered', 'skipped_known', 'tested_out'),
    attempts: count,
    bestAccuracy: orNull(ratio),
    updatedAtIso: iso,
  }),
  letters: shape({
    id: name,
    pairId: name,
    status: oneOf('unseen', 'introduced', 'mastered', 'tested_out'),
    attempts: count,
    correctCount: count,
    recentOutcomes: list(flag),
    updatedAtIso: iso,
  }),
  trackFloors: shape({
    pairId: name,
    floors: mapOf(shape({ level: count, earnedScore: amount, assessedAtIso: iso })),
    failedJump: orNull(shape({ nextStage: count, atIso: iso, remainingTracks: list(trackId) })),
  }),
  passages: shape({
    id: name,
    pairId: name,
    title: text,
    fromStage: optional(count),
    unitCount: count,
    verifiedCoverage: ratio,
    audioUrl: audioPath,
    phrases: list(
      shape({
        text,
        glossL1: text,
        prosodyMarkup: text,
        startMs: amount,
        endMs: amount,
        unitIds: list(text),
        silentIndices: optional(list(count)),
        geminateIndices: optional(list(count)),
        heard: optional(spokenForm),
        endsSentence: optional(flag),
        tokens: optional(
          list(
            shape({
              surface: text,
              ruby: optional(text),
              rubyParts: optional(list(shape({ text, ruby: optional(text) }))),
              unitId: optional(text),
              spoken: optional(text),
            }),
          ),
        ),
      }),
    ),
    shadowingSentenceIndices: list(count),
    speakingPromptL1: text,
    speakingCues: list(text),
    comprehensionQuestions: list(storyCheck),
  }),
  probes: shape({
    pairId: name,
    weekNumber: count,
    dateIso: iso,
    passageId: text,
    isPassageUnseen: flag,
    unseenReadingSpeed: orNull(amount),
    readingSpeedUnit: oneOf('wpm', 'cpm'),
    comprehensionRatio: ratio,
    semanticMeanRtMs: orNull(amount),
    semanticCvrt: orNull(amount),
    prunedSpeechRateSpm: orNull(amount),
    meanLengthOfRun: orNull(amount),
    midClausePausesPerMin: orNull(amount),
  }),
  sessionLogs: shape({
    id: name,
    pairId: name,
    dateIso: iso,
    mode: oneOf('micro', 'receptive_only', 'full'),
    completedBlocks: list(text),
    durationSec: amount,
    stageBefore: optional(count),
  }),
  settings: shape({ key: name, value: matches((value) => value !== undefined) }),
}

/** Settings of a language, by what follows `<pairId>:` in the key. */
const PAIR_SETTINGS: Record<string, Check> = {
  hvptAccuracy: mapOf(shape({ attempts: count, correct: count })),
  pacerSpeed: amount,
  probeExposures: mapOf(iso),
  isOnboarded: flag,
  customPassages: list(
    shape({ id: name, topic: text, text, verifiedCoverage: ratio, createdIso: iso }),
  ),
}

const TABLES = Object.keys(RECORDS) as (keyof StorageSnapshot)[]

/** The key of a record within its table, as the database sees it. */
const keyOf = (table: keyof StorageSnapshot, record: Record<string, unknown>): string => {
  if (table === 'settings') return String(record.key)
  if (table === 'trackFloors') return String(record.pairId)
  return JSON.stringify([record.pairId, table === 'probes' ? record.weekNumber : record.id])
}

function checkTables(tables: Record<string, unknown>): StorageSnapshot {
  for (const table of TABLES) {
    const records = tables[table]
    if (!Array.isArray(records)) return fail(table)
    const keys = new Set<string>()
    records.forEach((record: unknown, i) => {
      RECORDS[table](record, `${table}[${i}]`)
      const key = keyOf(table, record as Record<string, unknown>)
      if (keys.has(key)) fail(`${table}[${i}]: duplicate`)
      keys.add(key)
      if (table !== 'settings') return
      const setting = record as { key: string; value: unknown }
      PAIR_SETTINGS[setting.key.split(':')[1] ?? '']?.(setting.value, setting.key)
    })
  }
  return Object.fromEntries(TABLES.map((table) => [table, tables[table]])) as unknown as StorageSnapshot
}

export function serializeBackup(
  snapshot: StorageSnapshot,
  schemaVersion: number,
  now: Date,
): string {
  return JSON.stringify({
    format: FORMAT,
    formatVersion: FORMAT_VERSION,
    schemaVersion,
    exportedAtIso: now.toISOString(),
    tables: snapshot,
  })
}

/** Reads a backup file, or throws a `BackupError`. Nothing is taken from a file with a fault. */
export function parseBackup(
  content: string,
  schemaVersion: number,
): { snapshot: StorageSnapshot; exportedAtIso: string } {
  let file: unknown
  try {
    file = JSON.parse(content)
  } catch {
    // The parser's own message may quote the file.
    throw new BackupError('not_json')
  }
  if (!isRecord(file) || file.format !== FORMAT) throw new BackupError('not_backup')
  const versions = [file.formatVersion, file.schemaVersion]
  if (!versions.every((version) => Number.isInteger(version) && (version as number) >= 1)) {
    throw new BackupError('damaged', 'version')
  }
  if ((versions[0] as number) > FORMAT_VERSION || (versions[1] as number) > schemaVersion) {
    throw new BackupError('newer_version', `format ${versions[0]}, schema ${versions[1]}`)
  }
  iso(file.exportedAtIso, 'exportedAtIso')
  if (!isRecord(file.tables)) return fail('tables')
  return { snapshot: checkTables(file.tables), exportedAtIso: file.exportedAtIso as string }
}

/** Records by language. Passages are left out of the counts, since every install brings them. */
export function summarizeSnapshot(snapshot: StorageSnapshot): BackupSummary {
  const languages = new Map<string, BackupCounts>()
  const of = (pairId: string) => {
    const counts = languages.get(pairId) ?? {
      wordsStarted: 0,
      patternsStarted: 0,
      cards: 0,
      letters: 0,
      probes: 0,
      sessions: 0,
      records: 0,
    }
    languages.set(pairId, counts)
    return counts
  }
  const tally = (
    records: readonly { pairId: string }[],
    field: Exclude<keyof BackupCounts, 'records'> | null,
  ) => {
    for (const record of records) {
      const counts = of(record.pairId)
      counts.records++
      if (field) counts[field]++
    }
  }
  const isStarted = ({ fsrs }: { fsrs: { reps: number } }) => fsrs.reps > 0
  tally(snapshot.lexicalUnits.filter(isStarted), 'wordsStarted')
  tally(snapshot.lexicalUnits.filter((unit) => !isStarted(unit)), null)
  tally(snapshot.patterns.filter(isStarted), 'patternsStarted')
  tally(snapshot.patterns.filter((pattern) => !isStarted(pattern)), null)
  tally(snapshot.foundations, 'cards')
  tally(snapshot.letters, 'letters')
  tally(snapshot.probes, 'probes')
  tally(snapshot.sessionLogs, 'sessions')
  tally(snapshot.trackFloors, null)
  tally(snapshot.passages, null)
  return {
    languages: [...languages]
      .map(([pairId, counts]) => ({ pairId, ...counts }))
      .sort((a, b) => (a.pairId < b.pairId ? -1 : 1)),
    totalRecords: TABLES.reduce((sum, table) => sum + snapshot[table].length, 0),
  }
}
