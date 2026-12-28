import { describe, expect, it } from 'vitest'
import { computeNorthStars, getProbeStatus, selectProbePassage } from './probeSchedule'
import { START, THRESHOLDS, daysAfterStart } from './testFixtures'
import type { WeeklyTransferProbe } from './types'

const probe = (
  weekNumber: number,
  overrides: Partial<WeeklyTransferProbe> = {},
): WeeklyTransferProbe => ({
  pairId: 'xx-yy',
  weekNumber,
  dateIso: daysAfterStart(weekNumber * 7).toISOString(),
  passageId: 'p',
  isPassageUnseen: true,
  unseenReadingSpeed: 100 + weekNumber * 10,
  readingSpeedUnit: 'wpm',
  comprehensionRatio: 0.8,
  semanticMeanRtMs: 1000 - weekNumber * 50,
  semanticCvrt: 0.4,
  prunedSpeechRateSpm: 150,
  meanLengthOfRun: 4 + weekNumber,
  midClausePausesPerMin: 12 - weekNumber,
  ...overrides,
})

describe('getProbeStatus', () => {
  it('asks for the baseline first', () => {
    expect(getProbeStatus([], START)).toEqual({ kind: 'baseline', isDue: true, nextWeekNumber: 0 })
  })

  it('is due from exactly 7 days after the latest probe', () => {
    const probes = [probe(1), probe(0)]
    const almost = new Date(daysAfterStart(14).getTime() - 1)
    expect(getProbeStatus(probes, almost)).toMatchObject({ kind: 'weekly', isDue: false })
    expect(getProbeStatus(probes, daysAfterStart(14))).toMatchObject({
      isDue: true,
      nextWeekNumber: 2,
    })
  })
})

describe('selectProbePassage', () => {
  const passages = [{ id: 'a' }, { id: 'b' }]
  const shown = (day: number) => daysAfterStart(day).toISOString()
  const select = (exposures: Record<string, string>, day: number) => {
    const result = selectProbePassage(passages, exposures, daysAfterStart(day))
    return result && [result.passage.id, result.isUnseen]
  }

  it('prefers new texts, then the one shown longest ago', () => {
    expect(select({}, 0)).toEqual(['a', true])
    expect(select({ a: shown(0) }, 7)).toEqual(['b', true])
    expect(select({ a: shown(5), b: shown(0) }, 7)).toEqual(['b', false])
  })

  it('treats a text as unseen again after 21 days', () => {
    expect(select({ a: shown(0), b: shown(7) }, 21)).toEqual(['a', true])
    expect(select({ a: shown(0), b: shown(7) }, 20)).toEqual(['a', false])
  })

  it('returns null without passages', () => {
    expect(selectProbePassage([], {}, START)).toBeNull()
  })
})

describe('computeNorthStars', () => {
  it('reports change since week 0 for every metric', () => {
    const trends = computeNorthStars([probe(2), probe(0), probe(1)], THRESHOLDS)
    expect(trends.unseenReadingSpeed).toMatchObject({ baseline: 100, latest: 120, delta: 20 })
    expect(trends.semanticMeanRtMs.delta).toBe(-100)
    expect(trends.semanticCvrt.delta).toBe(0)
    expect(trends.meanLengthOfRun.delta).toBe(2)
    expect(trends.midClausePausesPerMin.delta).toBe(-2)
  })

  it('keeps uncounted reading out of the trend but still lists it', () => {
    const { unseenReadingSpeed: trend } = computeNorthStars(
      [
        probe(0),
        probe(1),
        probe(2, { unseenReadingSpeed: 300, comprehensionRatio: 0.6 }),
        probe(3, { unseenReadingSpeed: 280, isPassageUnseen: false }),
      ],
      THRESHOLDS,
    )
    expect(trend).toMatchObject({ baseline: 100, latest: 110, delta: 10 })
    expect(trend.points.map((point) => point.isCounted)).toEqual([true, true, false, false])
  })

  it('measures from the first probe that has the metric', () => {
    const silent = { meanLengthOfRun: null, midClausePausesPerMin: null }
    const { meanLengthOfRun } = computeNorthStars([probe(0, silent), probe(1), probe(2)], THRESHOLDS)
    expect(meanLengthOfRun).toMatchObject({ baseline: 5, latest: 6, delta: 1 })
    expect(computeNorthStars([probe(0)], THRESHOLDS).unseenReadingSpeed.delta).toBeNull()
  })
})
