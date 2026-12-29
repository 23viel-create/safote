import { expect, it } from 'vitest'
import { applyActiveReview, markUnitIntroduced } from '../../engine/fsrs'
import { markPatternIntroduced } from '../../engine/patterns'
import { START, THRESHOLDS, makePattern, makeUnit } from '../../engine/testFixtures'
import { summarizeSession } from './summarizeSession'

it('counts what changed for the better, and only that', () => {
  const right = makeUnit({ id: 'right' })
  const wrong = makeUnit({ id: 'wrong' })
  const fresh = makeUnit({ id: 'fresh', introducedAtIso: null, stage: 'target_i_plus_1' })
  const idle = makeUnit({ id: 'idle', recentOutcomes: [true] })
  const patterns = [makePattern({ id: 'old' }), makePattern({ id: 'new', introducedAtIso: null })]
  const review = { now: START, thresholds: THRESHOLDS }

  const gains = summarizeSession(
    { units: [right, wrong, fresh, idle], patterns },
    {
      units: [
        applyActiveReview(right, 'good', { ...review, isCorrect: true }),
        applyActiveReview(wrong, 'again', { ...review, isCorrect: false }),
        markUnitIntroduced(fresh, START),
        idle,
      ],
      patterns: [patterns[0]!, markPatternIntroduced(patterns[1]!, START)],
    },
  )
  expect(gains).toEqual({
    strengthened: ['right'],
    introduced: ['fresh'],
    practicedPatternIds: ['new'],
  })
})
