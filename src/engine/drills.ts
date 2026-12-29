import type { ReviewRating } from './fsrs'

/** Words are often recognized before they end. Below this, a time would look like an accident. */
const MIN_HEARD_RT_MS = 250

/** Decision time for a word that was heard, counted from the moment it had been said in full. */
export const heardRtMs = (pressedAtMs: number, spokenAtMs: number): number =>
  Math.max(MIN_HEARD_RT_MS, pressedAtMs - spokenAtMs)

/**
 * FSRS rating for a drill response. The learner never grades themselves: a correct but
 * slow or assisted answer counts as "hard".
 */
export function rateResponse(response: {
  isCorrect: boolean
  rtMs: number
  slowFromMs: number
  /** The stimulus had to be repeated. */
  neededRepeat: boolean
}): ReviewRating {
  if (!response.isCorrect) return 'again'
  return response.neededRepeat || response.rtMs >= response.slowFromMs ? 'hard' : 'good'
}
