import { getRetrievability, isUnitDue } from './fsrs'
import type { LexicalUnit } from './types'

const byId = (a: LexicalUnit, b: LexicalUnit) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)

/**
 * Units for a 1–2 minute `micro` session, in priority order:
 * 1. reviewed units that are due, most forgotten first;
 * 2. declarative trap-tagged units that are not automatic yet, slowest first, then
 *    most variable (units without RT data last);
 * 3. never-reviewed units, only if there is room, so new material cannot crowd out reviews.
 *
 * Expects units of a single language pair. The result does not depend on input order.
 */
export function selectMicroSessionUnits(
  units: readonly LexicalUnit[],
  now: Date,
  maxItems = 12,
): LexicalUnit[] {
  const reviewed = units.filter((unit) => unit.fsrs.lastReviewIso !== null)

  const due = reviewed
    .filter((unit) => isUnitDue(unit, now))
    .map((unit) => ({ unit, retrievability: getRetrievability(unit, now) }))
    .sort((a, b) => a.retrievability - b.retrievability || byId(a.unit, b.unit))
    .map(({ unit }) => unit)

  const slowTraps = reviewed
    .filter(
      (unit) =>
        unit.stage === 'declarative' &&
        unit.transferTrapTag !== undefined &&
        !isUnitDue(unit, now),
    )
    .sort(
      (a, b) =>
        (b.meanRtMs ?? 0) - (a.meanRtMs ?? 0) || (b.cvrt ?? 0) - (a.cvrt ?? 0) || byId(a, b),
    )

  const unseen = units.filter((unit) => unit.fsrs.lastReviewIso === null).sort(byId)

  return [...due, ...slowTraps, ...unseen].slice(0, Math.max(0, maxItems))
}
