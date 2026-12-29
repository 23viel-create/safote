import { expect, it } from 'vitest'
import { heardRtMs, rateResponse } from './drills'

it.each([
  [{ isCorrect: true, rtMs: 700, neededRepeat: false }, 'good'],
  [{ isCorrect: true, rtMs: 1500, neededRepeat: false }, 'hard'],
  [{ isCorrect: true, rtMs: 700, neededRepeat: true }, 'hard'],
  [{ isCorrect: false, rtMs: 700, neededRepeat: false }, 'again'],
])('rates %o as %s', (response, rating) => {
  expect(rateResponse({ ...response, slowFromMs: 1500 })).toBe(rating)
})

it('times a heard word from the moment it had been said', () => {
  expect(heardRtMs(2000, 1400)).toBe(600)
  // Recognized before it ended.
  expect(heardRtMs(1300, 1400)).toBe(250)
})
