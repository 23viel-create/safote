import type { ReviewRating } from './fsrs'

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
