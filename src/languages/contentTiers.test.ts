import { describe, expect, it } from 'vitest'
import { audioTiers, tierOfStage } from './contentTiers'
import { getSeedPack, listLanguagePacks } from './allPacks'

it('divides twelve stages into three tiers', () => {
  const stages = Array.from({ length: 12 }, (_, i) => i + 1)
  expect(stages.map(tierOfStage)).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3])
})

describe.each(listLanguagePacks().map(({ pairId }) => pairId))('%s', (pairId) => {
  const seed = getSeedPack(pairId)
  const tiers = audioTiers(seed)

  it('gives a tier to every word, pattern and passage of its own', () => {
    const units = seed.createUnits(new Date(0))
    for (const { id, tier } of units) {
      expect([1, 2, 3]).toContain(tier)
      expect(tiers.get(seed.catalog[id]!.audioUrl)).toBeLessThanOrEqual(tier!)
    }
    for (const { audioUrl, fromStage = 1 } of seed.passages) {
      expect(tiers.get(audioUrl)).toBe(tierOfStage(fromStage))
    }
    expect([...tiers.keys()].every((url) => url.startsWith(`/audio/${pairId}/`))).toBe(true)
  })

  it('has words in all three tiers', () => {
    expect([...new Set(tiers.values())].sort()).toEqual([1, 2, 3])
  })
})
