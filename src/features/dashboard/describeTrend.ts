import type { NorthStarId, NorthStarTrend } from '../../engine/probeSchedule'

export type AreaId = 'reading' | 'retrieval' | 'speaking'
export type Direction = 'unmeasured' | 'first' | 'better' | 'steady' | 'dip'

/** The measure that speaks for each area in plain language; the others are in Advanced Mode. */
const AREA_METRICS: Record<AreaId, { id: NorthStarId; isLowerBetter: boolean }> = {
  reading: { id: 'unseenReadingSpeed', isLowerBetter: false },
  retrieval: { id: 'semanticMeanRtMs', isLowerBetter: true },
  speaking: { id: 'meanLengthOfRun', isLowerBetter: false },
}

/** Changes below this share of the first measurement are ordinary fluctuation. */
const NOISE_SHARE = 0.05

/** How the latest measurement compares with the learner's own first one. */
export function describeTrend(
  trends: Record<NorthStarId, NorthStarTrend>,
  area: AreaId,
): Direction {
  const { id, isLowerBetter } = AREA_METRICS[area]
  const { baseline, delta } = trends[id]
  if (baseline === null) return 'unmeasured'
  if (delta === null) return 'first'
  const gain = isLowerBetter ? -delta : delta
  if (Math.abs(gain) < Math.abs(baseline) * NOISE_SHARE) return 'steady'
  return gain > 0 ? 'better' : 'dip'
}
