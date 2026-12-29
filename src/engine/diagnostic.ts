import { type ReadingMeasurement, type SemanticTrial, buildProbe } from './probe'
import type { LanguagePack, LexicalUnit, WeeklyTransferProbe } from './types'

/** Result of checking one unit of the lexicon, whatever the task. */
export interface UnitCheck {
  unitId: string
  isCorrect: boolean
  /** Correct, but too slow to call it known. */
  isSlow: boolean
}

export interface DiagnosticResult {
  baseline: WeeklyTransferProbe
  /** Only the units whose starting status changes. */
  updatedUnits: LexicalUnit[]
}

/**
 * Starting status from a unit check. A diagnostic is not practice, so it writes no review,
 * outcome or RT. Units that already have a review history keep their status.
 */
export function placeUnit(unit: LexicalUnit, check: UnitCheck, now: Date): LexicalUnit {
  if (unit.fsrs.reps > 0) return unit
  const isKnown = check.isCorrect && !check.isSlow
  if (isKnown === (unit.introducedAtIso !== null)) return unit
  return isKnown
    ? { ...unit, stage: 'declarative', introducedAtIso: now.toISOString() }
    : { ...unit, stage: 'target_i_plus_1', introducedAtIso: null }
}

/** Speech is not part of the diagnostic, so the baseline's spoken metrics are `null`. */
export function scoreDiagnostic(input: {
  pack: LanguagePack
  units: readonly LexicalUnit[]
  reading: ReadingMeasurement
  trials: readonly SemanticTrial[]
  checks: readonly UnitCheck[]
  now: Date
  /** Above 0 for a repeated diagnostic, which can add to what is known but takes nothing back. */
  weekNumber?: number
}): DiagnosticResult {
  const { pack, units, reading, trials, checks, now, weekNumber = 0 } = input
  const counted = weekNumber === 0 ? checks : checks.filter((c) => c.isCorrect && !c.isSlow)
  return {
    baseline: buildProbe({ pack, weekNumber, now, reading, trials, fluency: null }),
    updatedUnits: counted.flatMap((check) => {
      const unit = units.find(({ id }) => id === check.unitId)
      if (!unit) return []
      const placed = placeUnit(unit, check, now)
      return placed === unit ? [] : placed
    }),
  }
}
