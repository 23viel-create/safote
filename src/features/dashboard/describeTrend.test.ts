import { expect, it } from 'vitest'
import { computeNorthStars } from '../../engine/probeSchedule'
import { THRESHOLDS, makeProbe } from '../../engine/testFixtures'
import { describeTrend } from './describeTrend'

const trends = (...speeds: (number | null)[]) =>
  computeNorthStars(
    speeds.map((unseenReadingSpeed, weekNumber) =>
      makeProbe({
        weekNumber,
        unseenReadingSpeed,
        // Faster access whenever reading is faster.
        semanticMeanRtMs: unseenReadingSpeed && 100_000 / unseenReadingSpeed,
      }),
    ),
    THRESHOLDS,
  )

it.each([
  [[], 'unmeasured'],
  [[null], 'unmeasured'],
  [[100], 'first'],
  [[100, 103], 'steady'],
  [[100, 120], 'better'],
  [[100, 80], 'dip'],
] as const)('describes %j as %s', (speeds, direction) => {
  expect(describeTrend(trends(...speeds), 'reading')).toBe(direction)
  // Here lower is better, so the same probes lead to the same words.
  expect(describeTrend(trends(...speeds), 'retrieval')).toBe(direction)
})
