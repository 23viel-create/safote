import { expect, it } from 'vitest'
import { rateResponse } from './drills'

it.each([
  [{ isCorrect: true, rtMs: 700, neededRepeat: false }, 'good'],
  [{ isCorrect: true, rtMs: 1500, neededRepeat: false }, 'hard'],
  [{ isCorrect: true, rtMs: 700, neededRepeat: true }, 'hard'],
  [{ isCorrect: false, rtMs: 700, neededRepeat: false }, 'again'],
])('rates %o as %s', (response, rating) => {
  expect(rateResponse({ ...response, slowFromMs: 1500 })).toBe(rating)
})
