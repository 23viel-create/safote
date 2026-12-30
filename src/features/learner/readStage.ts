import { computeProgressionSnapshot } from '../../engine/levels'
import type { LoadedLanguage } from '../../languages'
import type { StorageService } from '../../platform'

export interface StageSummary {
  stage: number
  stageCount: number
}

/** Whether anything was ever done in the language. Answers without loading its pack. */
export async function wasStarted(storage: StorageService, pairId: string): Promise<boolean> {
  const [sessions, probes, assessment, foundations, letters] = await Promise.all([
    storage.sessionLogs.list(pairId),
    storage.probes.list(pairId),
    storage.trackFloors.get(pairId),
    storage.foundations.list(pairId),
    storage.letters.list(pairId),
  ])
  return assessment !== null || [sessions, probes, foundations, letters].some((l) => l.length > 0)
}

/** The stage of a language that is not open now. Only reads, and never seeds or changes it. */
export async function readStage(
  storage: StorageService,
  { pack, seed }: LoadedLanguage,
  now: Date,
): Promise<StageSummary> {
  const { pairId } = pack
  const [units, patterns, foundations, letters, assessment, passages, probes, sessions, hvptStats] =
    await Promise.all([
      storage.lexicalUnits.list(pairId),
      storage.patterns.list(pairId),
      storage.foundations.list(pairId),
      storage.letters.list(pairId),
      storage.trackFloors.get(pairId),
      storage.passages.list(pairId),
      storage.probes.list(pairId),
      storage.sessionLogs.list(pairId),
      storage.hvptAccuracy.get(pairId),
    ])
  const { currentStage } = computeProgressionSnapshot({
    pack,
    foundationCards: seed.foundations,
    foundations,
    letters,
    assessment,
    units,
    patterns,
    probes,
    passages,
    hvptStats,
    sessions,
    now,
  })
  return { stage: currentStage, stageCount: pack.stages.length }
}
