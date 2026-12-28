import 'fake-indexeddb/auto'
import { expect, it } from 'vitest'
import { applyActiveReview } from '../../engine/fsrs'
import { getLanguagePack, getSeedPack } from '../../languages'
import { createWebStorage } from '../../platform/webDb'
import { seedLearner } from './seedLearner'

const NOW = new Date('2026-01-01T08:00:00.000Z')
const LATER = new Date('2026-01-09T08:00:00.000Z')
const seed = getSeedPack('he-en')

it('seeds once and never overwrites progress on later runs', async () => {
  const storage = createWebStorage('seed-test')
  await seedLearner(storage, 'he-en', seed, NOW)
  const first = await storage.lexicalUnits.list('he-en')
  expect(first).toHaveLength(seed.createUnits(NOW).length)
  expect(await storage.passages.list('he-en')).toHaveLength(seed.passages.length)

  const quite = (await storage.lexicalUnits.get('he-en', 'quite'))!
  const practised = applyActiveReview(quite, 'good', {
    now: NOW, rtMs: 700, isCorrect: true, thresholds: getLanguagePack('he-en').thresholds,
  })
  await storage.lexicalUnits.put(practised)
  // A unit absent from the database, as after an app update that extends the lexicon.
  await storage.lexicalUnits.delete('he-en', 'quiet')

  await seedLearner(storage, 'he-en', seed, LATER)
  expect(await storage.lexicalUnits.get('he-en', 'quite')).toEqual(practised)
  expect(await storage.lexicalUnits.get('he-en', 'quiet')).toBeDefined()
  expect(await storage.lexicalUnits.list('he-en')).toHaveLength(first.length)
})
