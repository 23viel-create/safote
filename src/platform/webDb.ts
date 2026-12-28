import Dexie, { type Table } from 'dexie'
import type {
  DailySessionLog,
  LexicalUnit,
  ReadingPassage,
  WeeklyTransferProbe,
} from '../engine/types'
import type { PairScopedRepository, StorageService } from './types'

type PairKey<K> = [pairId: string, key: K]

class SafoteDb extends Dexie {
  declare lexicalUnits: Table<LexicalUnit, PairKey<string>>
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

export function createWebStorage(dbName = 'safote-db'): StorageService {
  const db = new SafoteDb(dbName)
  return {
    init: async () => {
      await db.open()
    },
    lexicalUnits: pairScoped(db.lexicalUnits),
    passages: pairScoped(db.passages),
    probes: pairScoped(db.probes),
    sessionLogs: pairScoped(db.sessionLogs),
    settings: {
      get: async <T>(key: string) => (await db.settings.get(key))?.value as T | undefined,
      set: async (key, value) => {
        await db.settings.put({ key, value })
      },
      delete: async (key) => db.settings.delete(key),
    },
  }
}
