import {
  MIN_SAMPLES_GLOBAL_CVRT,
  computeReadingSpeed,
  computeRtStats,
  filterValidRtSamples,
} from './metrics'
import { isPlausibleReading } from './reading'
import type { CognitiveThresholds, LanguagePack, WeeklyTransferProbe } from './types'
import type { FluencyEstimate } from './vad'

export interface SemanticTrial {
  isCorrect: boolean
  rtMs: number
}

export interface ReadingMeasurement {
  passageId: string
  isPassageUnseen: boolean
  unitCount: number
  elapsedMs: number
  comprehensionRatio: number
}

/** Actual speech needed before the spoken metrics mean anything. */
export const MIN_PROBE_SPEECH_SEC = 15

/** Reaction times that count: correct and within the valid range. */
export const validSemanticRts = (trials: readonly SemanticTrial[]): number[] =>
  filterValidRtSamples(trials.filter(({ isCorrect }) => isCorrect).map(({ rtMs }) => rtMs))

/**
 * Whether another trial is needed: up to the planned number, and then only to replace
 * errors and lapses until there is enough for a reliable CVRT.
 */
export function needsMoreTrials(trials: readonly SemanticTrial[], plannedCount: number): boolean {
  return (
    trials.length < plannedCount || validSemanticRts(trials).length < MIN_SAMPLES_GLOBAL_CVRT
  )
}

export function buildProbe(input: {
  pack: LanguagePack
  weekNumber: number
  now: Date
  reading: ReadingMeasurement
  trials: readonly SemanticTrial[]
  /** `null` if speech was skipped or could not be recorded. */
  fluency: FluencyEstimate | null
}): WeeklyTransferProbe {
  const { pack, weekNumber, now, reading, trials, fluency } = input
  const { unitCount, elapsedMs, comprehensionRatio } = reading
  const { validCount, meanRtMs, cvrt } = computeRtStats(validSemanticRts(trials))
  return {
    pairId: pack.pairId,
    weekNumber,
    dateIso: now.toISOString(),
    passageId: reading.passageId,
    isPassageUnseen: reading.isPassageUnseen,
    unseenReadingSpeed:
      elapsedMs > 0 && isPlausibleReading(unitCount, elapsedMs, pack)
        ? computeReadingSpeed(
            unitCount,
            elapsedMs,
            comprehensionRatio,
            pack.thresholds.comprehensionGateMin,
          ).speedPerMin
        : null,
    readingSpeedUnit: pack.readingSpeedUnit,
    comprehensionRatio,
    semanticMeanRtMs: validCount >= MIN_SAMPLES_GLOBAL_CVRT ? meanRtMs : null,
    semanticCvrt: cvrt,
    prunedSpeechRateSpm: fluency?.prunedSpeechRateSpm ?? null,
    meanLengthOfRun: fluency?.meanLengthOfRun ?? null,
    midClausePausesPerMin: fluency?.midClausePausesPerMin ?? null,
  }
}

/** Speed without comprehension, or on a familiar text, is not reading speed. */
export function countsForReading(
  probe: WeeklyTransferProbe,
  { comprehensionGateMin }: Pick<CognitiveThresholds, 'comprehensionGateMin'>,
): probe is WeeklyTransferProbe & { unseenReadingSpeed: number } {
  return (
    probe.unseenReadingSpeed !== null &&
    probe.isPassageUnseen &&
    probe.comprehensionRatio >= comprehensionGateMin
  )
}
