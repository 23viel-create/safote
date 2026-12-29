import Dexie, { type Table } from 'dexie'
import type { HvptAccuracy } from '../engine/hvpt'
import type {
  AssessmentRecord,
  DailySessionLog,
  FoundationLessonProgress,
  LetterProgress,
  LexicalUnit,
  ReadingPassage,
  SentencePatternProgress,
  WeeklyTransferProbe,
} from '../engine/types'
import type { PairScopedRepository, StorageService, StorageSnapshot } from './types'

/** The learner's key for optional AI features. */
export const AI_KEY_SETTING = 'geminiApiKey'
/** Settings that never leave the device. */
const SECRET_SETTINGS: readonly string[] = [AI_KEY_SETTING]

type PairKey<K> = [pairId: string, key: K]

class SafoteDb extends Dexie {
  declare lexicalUnits: Table<LexicalUnit, PairKey<string>>
  declare patterns: Table<SentencePatternProgress, PairKey<string>>
  declare foundations: Table<FoundationLessonProgress, PairKey<string>>
  declare letters: Table<LetterProgress, PairKey<string>>
  /** One record per pair. */
  declare trackFloors: Table<AssessmentRecord, string>
  declare passages: Table<ReadingPassage, PairKey<string>>
  declare probes: Table<WeeklyTransferProbe, PairKey<number>>
  declare sessionLogs: Table<DailySessionLog, PairKey<string>>
  declare settings: Table<{ key: string; value: unknown }, string>

  constructor(name: string) {
    super(name)
    this.version(1).stores({
      lexicalUnits: '[pairId+id], pairId',
      passages: '[pairId+id], pairId',
      probes: '[pairId+weekNumber], pairId',
      sessionLogs: '[pairId+id], pairId',
      settings: 'key',
    })
    // Lists only what is new: Dexie carries every other table over with its data.
    this.version(2).stores({ patterns: '[pairId+id], pairId' })
    this.version(3).stores({ foundations: '[pairId+id], pairId' })
    this.version(4).stores({ letters: '[pairId+id], pairId', trackFloors: 'pairId' })
  }
}

function pairScoped<T extends { pairId: string }, K extends string | number>(
  table: Table<T, PairKey<K>>,
): PairScopedRepository<T, K> {
  return {
    get: async (pairId, key) => table.get([pairId, key]),
    list: async (pairId) => table.where('pairId').equals(pairId).toArray(),
    put: async (record) => {
      await table.put(record)
    },
    putMany: async (records) => {
      // The explicit transaction rolls everything back if any record fails.
      await table.db.transaction('rw', table, () => table.bulkPut(records))
    },
    delete: async (pairId, key) => table.delete([pairId, key]),
  }
}

/** One small record per pair, so it lives in `settings` and needs no table of its own. */
const hvptKey = (pairId: string) => `${pairId}:hvptAccuracy`

export function createWebStorage(dbName = 'safote-db'): StorageService {
  const db = new SafoteDb(dbName)
  return {
    init: async () => {
      await db.open()
    },
    lexicalUnits: pairScoped(db.lexicalUnits),
    patterns: pairScoped(db.patterns),
    foundations: pairScoped(db.foundations),
    letters: pairScoped(db.letters),
    trackFloors: {
      get: async (pairId) => (await db.trackFloors.get(pairId)) ?? null,
      put: async (record) => {
        await db.trackFloors.put(record)
      },
    },
    passages: pairScoped(db.passages),
    probes: pairScoped(db.probes),
    sessionLogs: pairScoped(db.sessionLogs),
    hvptAccuracy: {
      get: async (pairId) =>
        ((await db.settings.get(hvptKey(pairId)))?.value as HvptAccuracy | undefined) ?? {},
      put: async (pairId, accuracy) => {
        await db.settings.put({ key: hvptKey(pairId), value: accuracy })
      },
    },
    settings: {
      get: async <T>(key: string) => (await db.settings.get(key))?.value as T | undefined,
      set: async (key, value) => {
        await db.settings.put({ key, value })
      },
      delete: async (key) => db.settings.delete(key),
    },
    schemaVersion: db.verno,
    snapshot: () =>
      db.transaction('r', db.tables, async () => {
        const entries = await Promise.all(
          db.tables.map(async (table) => [table.name, await table.toArray()] as const),
        )
        const snapshot = Object.fromEntries(entries) as unknown as StorageSnapshot
        snapshot.settings = snapshot.settings.filter(({ key }) => !SECRET_SETTINGS.includes(key))
        return snapshot
      }),
    replaceAll: (snapshot) =>
      db.transaction('rw', db.tables, async () => {
        const secrets = await db.settings.where('key').anyOf(SECRET_SETTINGS).toArray()
        for (const table of db.tables) {
          await table.clear()
          await table.bulkAdd(snapshot[table.name as keyof StorageSnapshot])
        }
        await db.settings.bulkDelete([...SECRET_SETTINGS])
        await db.settings.bulkPut(secrets)
      }),
  }
}
