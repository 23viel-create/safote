import 'fake-indexeddb/auto'
import { expect, it } from 'vitest'
import { getLanguagePack, getSeedPack } from '../../languages/allPacks'
import { createWebStorage } from '../../platform/webDb'
import { readStage, wasStarted } from './readStage'
import { seedLearner } from './seedLearner'

const NOW = new Date('2026-01-01T08:00:00.000Z')
const pairId = 'he-es'
const pack = getLanguagePack(pairId)
const seed = getSeedPack(pairId)

it('tells a language that was only opened from one that was practiced', async () => {
  const storage = createWebStorage('stage-started')
  expect(await wasStarted(storage, pairId)).toBe(false)
  await seedLearner(storage, pairId, seed, NOW)
  expect(await wasStarted(storage, pairId)).toBe(false)
  await storage.sessionLogs.put({
    id: 'x', pairId, dateIso: NOW.toISOString(), mode: 'micro',
    completedBlocks: ['words'], durationSec: 60, stageBefore: 1,
  })
  expect(await wasStarted(storage, pairId)).toBe(true)
  expect(await wasStarted(storage, 'he-en')).toBe(false)
})

it('reads the stage of a language that is not open, and writes nothing', async () => {
  const storage = createWebStorage('stage-read')
  expect(await readStage(storage, { pack, seed }, NOW)).toEqual({ stage: 1, stageCount: 12 })
  expect(await storage.lexicalUnits.list(pairId)).toEqual([])

  const requirement = pack.stages[2]!
  await storage.trackFloors.put({
    pairId,
    floors: Object.fromEntries(
      pack.tracks.map(({ id }) => [
        id,
        { level: 30, earnedScore: 0, assessedAtIso: NOW.toISOString() },
      ]),
    ),
    failedJump: null,
  })
  const { stage } = await readStage(storage, { pack, seed }, NOW)
  expect(stage).toBeGreaterThanOrEqual(requirement.stage)
})
