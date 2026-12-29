import { expect, it } from 'vitest'
import type { LevelSnapshot } from '../../engine/levels'
import { paceLine, percentPair } from './format'

it('shows a small gain with one decimal, and an unchanged value without', () => {
  expect(percentPair(0.34, 0.36)).toEqual(['34%', '36%'])
  expect(percentPair(0.341, 0.347)).toEqual(['34.1%', '34.7%'])
  expect(percentPair(0.341, 0.341)).toEqual(['34%', '34%'])
  expect(percentPair(0.99, 0.999)).toEqual(['99.0%', '99.9%'])
})

it('states the pace only when there is one', () => {
  const snapshot = (sessions: number | null, weeks: number | null, nextLevel = 3) =>
    ({
      nextLevel,
      estimatedSessionsToNext: sessions,
      estimatedWeeksToNext: weeks,
    }) as LevelSnapshot
  expect(paceLine(snapshot(6, 2), 5)).toBe('בקצב שלכם: עוד ~6 סשנים לרמה 3, כ-2 שבועות')
  expect(paceLine(snapshot(80, 30), 5)).toBe('בקצב שלכם: עוד ~80 סשנים לרמה 3')
  expect(paceLine(snapshot(null, null), 2)).toContain('אחרי שלושה סשנים')
  expect(paceLine(snapshot(null, null), 9)).toContain('תתעדכן')
})
