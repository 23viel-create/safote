import { expect, it } from 'vitest'
import { type HvptAccuracy, contrastWeight, recordHvptAnswer, selectContrasts } from './hvpt'

it('counts attempts and correct answers per contrast', () => {
  let accuracy: HvptAccuracy = {}
  accuracy = recordHvptAnswer(accuracy, 'live-leave', true)
  accuracy = recordHvptAnswer(accuracy, 'live-leave', false)
  accuracy = recordHvptAnswer(accuracy, 'bad-bed', true)
  expect(accuracy).toEqual({
    'live-leave': { attempts: 2, correct: 1 },
    'bad-bed': { attempts: 1, correct: 1 },
  })
})

/** Deterministic pseudo-random numbers in 0..1. */
function seededRandom() {
  let state = 7
  return () => (state = (state * 16807) % 2147483647) / 2147483647
}

const PAIRS = ['weak', 'middle', 'strong', 'new'].map((id) => ({ id }))
const ACCURACY: HvptAccuracy = {
  weak: { attempts: 20, correct: 10 },
  middle: { attempts: 20, correct: 16 },
  strong: { attempts: 20, correct: 20 },
}

it('weights weaker pairs higher, with new pairs in between and none at zero', () => {
  const weight = (id: string) => contrastWeight(ACCURACY[id])
  expect(weight('weak')).toBeGreaterThan(weight('middle'))
  expect(weight('middle')).toBeGreaterThan(weight('strong'))
  expect(weight('new')).toBeGreaterThan(weight('strong'))
  expect(weight('weak')).toBeGreaterThan(weight('new'))
  expect(weight('strong')).toBeGreaterThan(0)
})

it('selects weaker pairs more often but never drops a pair', () => {
  const random = seededRandom()
  const counts: Record<string, number> = { weak: 0, middle: 0, strong: 0, new: 0 }
  for (let i = 0; i < 2000; i++) {
    for (const { id } of selectContrasts(PAIRS, ACCURACY, 1, random)) counts[id]!++
  }
  expect(counts.weak).toBeGreaterThan(counts.middle! * 1.4)
  expect(counts.middle).toBeGreaterThan(counts.strong! * 1.4)
  expect(counts.strong).toBeGreaterThan(100)
})

it('shows every pair before repeating one', () => {
  const ids = selectContrasts(PAIRS, ACCURACY, 6, seededRandom()).map(({ id }) => id)
  expect(new Set(ids.slice(0, 4)).size).toBe(4)
  expect(ids).toHaveLength(6)
  expect(selectContrasts([], {}, 3, Math.random)).toEqual([])
})
