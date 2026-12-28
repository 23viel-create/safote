import type { LanguagePack, LexicalUnit, MasteryStage } from './types'

type Thresholds = LanguagePack['thresholds']

/** Trials needed for a global CVRT, such as the weekly probe. */
export const MIN_SAMPLES_GLOBAL_CVRT = 20
/** Active-task trials needed to judge a single lexical unit. */
export const MIN_SAMPLES_UNIT = 5

export interface RtStats {
  validCount: number
  meanRtMs: number | null
  /** Sample standard deviation (n − 1); `null` below 2 samples. */
  sdRtMs: number | null
  cvrt: number | null
}

/** Discards accidental taps and distraction pauses. Both bounds are inclusive. */
export function filterValidRtSamples(samplesMs: number[], minMs = 150, maxMs = 10000): number[] {
  return samplesMs.filter((rt) => rt >= minMs && rt <= maxMs)
}

/** Statistics over the valid samples; outliers are filtered out here. */
export function computeRtStats(
  samplesMs: number[],
  minSamplesForCvrt = MIN_SAMPLES_GLOBAL_CVRT,
): RtStats {
  const valid = filterValidRtSamples(samplesMs)
  const validCount = valid.length
  if (validCount === 0) return { validCount, meanRtMs: null, sdRtMs: null, cvrt: null }

  const meanRtMs = valid.reduce((sum, rt) => sum + rt, 0) / validCount
  if (validCount < 2) return { validCount, meanRtMs, sdRtMs: null, cvrt: null }

  const squaredDeviations = valid.reduce((sum, rt) => sum + (rt - meanRtMs) ** 2, 0)
  const sdRtMs = Math.sqrt(squaredDeviations / (validCount - 1))
  const cvrt = validCount >= minSamplesForCvrt ? sdRtMs / meanRtMs : null
  return { validCount, meanRtMs, sdRtMs, cvrt }
}

/**
 * Stage supported by the unit's active-task evidence. A unit that is already `automated`
 * stays so: only an explicit lapse demotes it (see `applyActiveReview`).
 */
export function evaluateUnitStage(
  unit: LexicalUnit,
  recentAccuracy: number,
  thresholds: Thresholds,
  minActiveSamplesForUnit = MIN_SAMPLES_UNIT,
): MasteryStage {
  if (unit.stage === 'automated') return 'automated'

  const { validCount, meanRtMs, cvrt } = computeRtStats(unit.recentRtMs, minActiveSamplesForUnit)
  const isAutomated =
    validCount >= minActiveSamplesForUnit &&
    recentAccuracy >= thresholds.automatedAccuracyMin &&
    meanRtMs !== null &&
    meanRtMs <= thresholds.automatedRtMaxMs &&
    cvrt !== null &&
    cvrt <= thresholds.automatedCvrtMax
  if (isAutomated) return 'automated'

  const hasActiveSuccess = unit.fsrs.reps > 0 && recentAccuracy > 0
  return hasActiveSuccess ? 'declarative' : unit.stage
}

/** Gate for every stage change: passive reading can never move a unit's stage. */
export function resolveStageTransition(
  current: MasteryStage,
  proposed: MasteryStage,
  source: 'active' | 'passive',
): MasteryStage {
  return source === 'active' ? proposed : current
}

/** Speed in the pack's unit per minute; valid only when comprehension reaches the gate. */
export function computeReadingSpeed(
  unitCount: number,
  elapsedMs: number,
  comprehensionRatio: number,
  comprehensionGate: number,
): { speedPerMin: number; isValid: boolean } {
  if (elapsedMs <= 0) return { speedPerMin: 0, isValid: false }
  return {
    speedPerMin: unitCount / (elapsedMs / 60_000),
    isValid: comprehensionRatio >= comprehensionGate,
  }
}

/**
 * @param syllableCount Syllables after removing repetitions and false starts.
 * @param totalSpeakingDurationSec Whole speaking turn, including pauses.
 * @param pauseDurationsSec Mid-clause pauses; those at or below the threshold are ignored.
 * @param boundaryPauseCount Pauses between clauses or turns. They end a run, so ignoring
 *   them would inflate the mean length of run, but they are not mid-clause pauses.
 */
export function computeSpeechFluency(
  syllableCount: number,
  totalSpeakingDurationSec: number,
  pauseDurationsSec: number[],
  pauseThresholdSec = 0.25,
  boundaryPauseCount = 0,
): { prunedSpeechRateSpm: number; meanLengthOfRun: number; midClausePausesPerMin: number } {
  if (totalSpeakingDurationSec <= 0) {
    return { prunedSpeechRateSpm: 0, meanLengthOfRun: 0, midClausePausesPerMin: 0 }
  }
  const pauseCount = pauseDurationsSec.filter((pause) => pause > pauseThresholdSec).length
  const minutes = totalSpeakingDurationSec / 60
  return {
    prunedSpeechRateSpm: syllableCount / minutes,
    // n pauses split the turn into n + 1 runs.
    meanLengthOfRun: syllableCount / (pauseCount + boundaryPauseCount + 1),
    midClausePausesPerMin: pauseCount / minutes,
  }
}
