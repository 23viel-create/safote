import { getRetrievability, isUnitDue } from './fsrs'
import type { LexicalUnit } from './types'

const byId = (a: LexicalUnit, b: LexicalUnit) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)

/** New units per session by default: enough to progress without overloading memory. */
const MAX_INTROS = 3

export interface MicroSessionItem {
  unit: LexicalUnit
  /** The unit must pass Errorless Intro before any active drill. */
  needsIntro: boolean
}

/**
 * Units for a short drill session, in priority order:
 * 1. reviewed units that are due, most forgotten first;
 * 2. declarative trap-tagged units that are not automatic yet, slowest first, then
 *    most variable (units without RT data last);
 * 3. up to `maxIntros` units that still need Errorless Intro, easier tiers first;
 * 4. introduced units that were never tested.
 *
 * New material only gets the space reviews leave over. Expects units of a single
 * language pair. The result does not depend on input order.
 */
export function selectMicroSessionUnits(
  units: readonly LexicalUnit[],
  now: Date,
  maxItems = 12,
  maxIntros = MAX_INTROS,
): MicroSessionItem[] {
  const introduced = units.filter((unit) => unit.introducedAtIso !== null)
  const reviewed = introduced.filter((unit) => unit.fsrs.lastReviewIso !== null)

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

  const awaitingIntro = units
    .filter((unit) => unit.introducedAtIso === null)
    .sort((a, b) => (a.tier ?? 1) - (b.tier ?? 1) || byId(a, b))
    .slice(0, maxIntros)
  const untested = introduced.filter((unit) => unit.fsrs.lastReviewIso === null).sort(byId)

  return [...due, ...slowTraps, ...awaitingIntro, ...untested]
    .slice(0, Math.max(0, maxItems))
    .map((unit) => ({ unit, needsIntro: unit.introducedAtIso === null }))
}
