import { expect, it } from 'vitest'
import type { ProgressionSnapshot } from '../../engine/levels'
import { getLanguagePack, listLanguagePacks } from '../../languages/allPacks'
import { paceLine, percentPair, shortStageTitle } from './format'

it('shows a small gain with one decimal, and an unchanged value without', () => {
  expect(percentPair(0.34, 0.36)).toEqual(['34%', '36%'])
  expect(percentPair(0.341, 0.347)).toEqual(['34.1%', '34.7%'])
  expect(percentPair(0.341, 0.341)).toEqual(['34%', '34%'])
  expect(percentPair(0.99, 0.999)).toEqual(['99.0%', '99.9%'])
})

it('states the pace only when there is one', () => {
  const snapshot = (sessions: number | null, weeks: number | null, nextStage = 3) =>
    ({
      nextStage,
      estimatedSessionsToNext: sessions,
      estimatedWeeksToNext: weeks,
    }) as ProgressionSnapshot
  expect(paceLine(snapshot(6, 2), 5)).toBe('בקצב שלכם: עוד ~6 סשנים לשלב 3, כ-2 שבועות')
  expect(paceLine(snapshot(80, 30), 5)).toBe('בקצב שלכם: עוד ~80 סשנים לשלב 3')
  expect(paceLine(snapshot(null, null), 2)).toContain('אחרי שלושה סשנים')
  expect(paceLine(snapshot(null, null), 9)).toContain('תתעדכן')
})

it('shortens every stage title without breaking its marks', () => {
  for (const { pairId } of listLanguagePacks()) {
    for (const { titleL1 } of getLanguagePack(pairId).stages) {
      const short = shortStageTitle(titleL1)
      expect(short.length, titleL1).toBeGreaterThan(3)
      expect(short.split('{').length, titleL1).toBe(short.split('}').length)
      expect(short).not.toMatch(/[()]/)
    }
  }
})
