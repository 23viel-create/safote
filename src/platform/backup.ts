import {
  BackupError,
  type BackupProblem,
  parseBackup,
  serializeBackup,
  summarizeSnapshot,
} from './backupFormat'
import { logFailure } from './errors'
import type { BackupService, StorageService } from './types'

/** Far above years of practice, and small enough to read on a phone. */
const MAX_FILE_BYTES = 50 * 1024 * 1024

/** Every failure becomes a `BackupError`. Its code names a place in the file, never the content. */
async function guarded<T>(
  stage: string,
  otherwise: BackupProblem,
  work: () => Promise<T>,
): Promise<T> {
  try {
    return await work()
  } catch (error) {
    const known =
      error instanceof BackupError
        ? error
        : new BackupError(otherwise, error instanceof Error ? error.name : '', error)
    logFailure('backup', stage, known)
    throw known
  }
}

export function createBackup(
  storage: Pick<StorageService, 'schemaVersion' | 'snapshot' | 'replaceAll'>,
  saveFile: (name: string, content: string) => void,
): BackupService {
  return {
    exportFile: (now) =>
      guarded('export', 'storage_failed', async () => {
        const content = serializeBackup(await storage.snapshot(), storage.schemaVersion, now)
        // A file that could not be restored must not pass for a backup.
        parseBackup(content, storage.schemaVersion)
        const name = `safote-backup-${now.toISOString().slice(0, 10)}.json`
        saveFile(name, content)
        return name
      }),
    inspect: (file) =>
      guarded('inspect', 'storage_failed', async () => {
        if (file.size > MAX_FILE_BYTES) throw new BackupError('too_large')
        const { snapshot, exportedAtIso } = parseBackup(await file.text(), storage.schemaVersion)
        return {
          exportedAtIso,
          inFile: summarizeSnapshot(snapshot),
          onDevice: summarizeSnapshot(await storage.snapshot()),
          restore: () => guarded('restore', 'storage_failed', () => storage.replaceAll(snapshot)),
        }
      }),
  }
}
