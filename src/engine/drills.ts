import type { ReviewRating } from './fsrs'

/** Words are often recognized before they end. Below this, a time would look like an accident. */
const MIN_HEARD_RT_MS = 250

/** Decision time for a word that was heard, counted from the moment it had been said in full. */
export const heardRtMs = (pressedAtMs: number, spokenAtMs: number): number =>
  Math.max(MIN_HEARD_RT_MS, pressedAtMs - spokenAtMs)

/** Up to here an answer comes as a chunk, and leaves no time for working out a rule. */
export const AUTOMATIC_RETRIEVAL_MS = 1500

/** Whether an answer came by itself or was still being put together. Only for display. */
export const retrievalPace = (rtMs: number): 'automatic' | 'building' =>
  rtMs < AUTOMATIC_RETRIEVAL_MS ? 'automatic' : 'building'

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
