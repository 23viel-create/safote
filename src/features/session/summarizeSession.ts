import type { LexicalUnit, SentencePatternProgress } from '../../engine/types'

interface Progress {
  units: readonly LexicalUnit[]
  patterns: readonly SentencePatternProgress[]
}

export interface SessionGains {
  /** Units answered correctly the last time they came up. */
  strengthened: string[]
  introduced: string[]
  practicedPatternIds: string[]
}

/** Compares the learner's items with how they were when the session began. */
export function summarizeSession(before: Progress, after: Progress): SessionGains {
  const earlierUnits = new Map(before.units.map((unit) => [unit.id, unit]))
  const earlierPatterns = new Map(before.patterns.map((pattern) => [pattern.id, pattern]))
  return {
    strengthened: after.units
      .filter(
        (unit) =>
          unit.fsrs.reps > (earlierUnits.get(unit.id)?.fsrs.reps ?? 0) &&
          unit.recentOutcomes.at(-1) === true,
      )
      .map(({ id }) => id),
    introduced: after.units
      .filter(
        (unit) =>
          unit.introducedAtIso !== null && earlierUnits.get(unit.id)?.introducedAtIso === null,
      )
      .map(({ id }) => id),
    // Items are replaced only when they change.
    practicedPatternIds: after.patterns
      .filter((pattern) => pattern !== earlierPatterns.get(pattern.id))
      .map(({ id }) => id),
  }
}
