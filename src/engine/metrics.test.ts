import { describe, expect, it } from 'vitest'
import {
  computeReadingSpeed,
  computeRtStats,
  computeSpeechFluency,
  evaluateUnitStage,
  filterValidRtSamples,
  resolveStageTransition,
} from './metrics'
import { THRESHOLDS, makeUnit } from './testFixtures'

describe('filterValidRtSamples', () => {
  it('drops outliers and non-numbers, keeping both bounds', () => {
    expect(filterValidRtSamples([149, 150, 600, 10000, 10001, NaN])).toEqual([150, 600, 10000])
  })

  it('accepts custom bounds', () => {
    expect(filterValidRtSamples([100, 200, 300], 200, 250)).toEqual([200])
  })
})

describe('computeRtStats', () => {
  const alternating = (count: number) =>
    Array.from({ length: count }, (_, i) => (i % 2 === 0 ? 500 : 700))

  it('withholds CVRT below 20 valid samples', () => {
    const stats = computeRtStats(alternating(19))
    expect(stats.validCount).toBe(19)
    expect(stats.sdRtMs).not.toBeNull()
    expect(stats.cvrt).toBeNull()
  })

  it('computes CVRT from the sample SD (n − 1) at 20 samples', () => {
    const stats = computeRtStats(alternating(20))
    const sd = Math.sqrt((20 * 100 ** 2) / 19)
    expect(stats.meanRtMs).toBe(600)
    expect(stats.sdRtMs).toBeCloseTo(sd, 10)
    expect(stats.cvrt).toBeCloseTo(sd / 600, 10)
  })

  it('counts only valid samples toward the minimum', () => {
    const stats = computeRtStats([...alternating(19), 20])
    expect(stats.validCount).toBe(19)
    expect(stats.cvrt).toBeNull()
  })

  it('handles empty and single-sample input', () => {
    expect(computeRtStats([])).toEqual({ validCount: 0, meanRtMs: null, sdRtMs: null, cvrt: null })
    expect(computeRtStats([500], 1)).toEqual({
      validCount: 1, meanRtMs: 500, sdRtMs: null, cvrt: null,
    })
  })
})

describe('evaluateUnitStage', () => {
  const steady = [600, 620, 610, 590, 605]
  const practised = (recentRtMs: number[]) =>
    makeUnit({ stage: 'declarative', recentRtMs, fsrs: { ...makeUnit().fsrs, reps: 5 } })

  it('promotes on 5 fast, stable, accurate active samples', () => {
    expect(evaluateUnitStage(practised(steady), 0.92, THRESHOLDS)).toBe('automated')
  })

  it.each([
    ['too few samples', steady.slice(1), 1],
    ['low accuracy', steady, 0.91],
    ['slow responses', steady.map((rt) => rt + 200), 1],
    ['unstable responses', [300, 1000, 300, 1000, 300], 1],
  ])('stays declarative with %s', (_, rts, accuracy) => {
    expect(evaluateUnitStage(practised(rts), accuracy, THRESHOLDS)).toBe('declarative')
  })

  it('leaves a unit without active evidence where it is', () => {
    expect(evaluateUnitStage(makeUnit({ stage: 'target_i_plus_1' }), 1, THRESHOLDS)).toBe('target_i_plus_1')
  })
})

describe('resolveStageTransition', () => {
  it('blocks every stage change from passive reading', () => {
    expect(resolveStageTransition('declarative', 'automated', 'passive')).toBe('declarative')
    expect(resolveStageTransition('target_i_plus_1', 'automated', 'passive')).toBe(
      'target_i_plus_1',
    )
    expect(resolveStageTransition('declarative', 'automated', 'active')).toBe('automated')
  })
})

describe('computeReadingSpeed', () => {
  it('is valid only from the comprehension gate upwards', () => {
    expect(computeReadingSpeed(300, 120_000, 0.8, 0.8)).toEqual({ speedPerMin: 150, isValid: true })
    expect(computeReadingSpeed(300, 120_000, 0.79, 0.8)).toEqual({
      speedPerMin: 150, isValid: false,
    })
  })

  it('is invalid without elapsed time', () => {
    expect(computeReadingSpeed(300, 0, 1, 0.8)).toEqual({ speedPerMin: 0, isValid: false })
  })
})

describe('computeSpeechFluency', () => {
  it('counts only pauses strictly longer than 0.25s', () => {
    expect(computeSpeechFluency(90, 30, [0.1, 0.25, 0.251, 0.8])).toEqual({
      prunedSpeechRateSpm: 180,
      meanLengthOfRun: 30,
      midClausePausesPerMin: 4,
    })
  })

  it('lets boundary pauses end a run without counting them as mid-clause', () => {
    expect(computeSpeechFluency(90, 30, [0.5], 0.25, 1)).toEqual({
      prunedSpeechRateSpm: 180, meanLengthOfRun: 30, midClausePausesPerMin: 2,
    })
  })

  it('treats unbroken speech as a single run', () => {
    expect(computeSpeechFluency(90, 30, []).meanLengthOfRun).toBe(90)
  })

  it('returns zeros without speech', () => {
    expect(computeSpeechFluency(0, 0, [])).toEqual({
      prunedSpeechRateSpm: 0, meanLengthOfRun: 0, midClausePausesPerMin: 0,
    })
  })
})
