import type { SeedPack } from '../../languages'
import type { StorageService } from '../../platform'

/**
 * Installs whatever is missing from the seed pack. Units that already exist hold learner
 * progress and are never rewritten; passages are static content and always refreshed.
 */
export async function seedLearner(
  storage: StorageService,
  pairId: string,
  seed: SeedPack,
  now: Date,
): Promise<void> {
  const existing = new Set((await storage.lexicalUnits.list(pairId)).map((unit) => unit.id))
  const missing = seed.createUnits(now).filter((unit) => !existing.has(unit.id))
  if (missing.length > 0) await storage.lexicalUnits.putMany(missing)
  await storage.passages.putMany(seed.passages)
}
