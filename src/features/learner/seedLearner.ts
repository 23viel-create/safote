import { createPatternProgress } from '../../engine/patterns'
import type { SeedPack } from '../../languages'
import type { StorageService } from '../../platform'

/**
 * Installs whatever is missing from the seed pack. Units and patterns that already exist hold
 * learner progress and are never rewritten; passages are static and always refreshed.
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
  const known = new Set((await storage.patterns.list(pairId)).map((pattern) => pattern.id))
  const added = seed.patterns.filter(({ id }) => !known.has(id))
  if (added.length > 0) {
    await storage.patterns.putMany(added.map(({ id }) => createPatternProgress(id, pairId)))
  }
  await storage.passages.putMany(seed.passages)
}
