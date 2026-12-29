import { type Grade, Rating, fsrs } from 'ts-fsrs'
import {
  MIN_SAMPLES_UNIT,
  computeRtStats,
  evaluateUnitStage,
  filterValidRtSamples,
  resolveStageTransition,
} from './metrics'
import type { FsrsState, LanguagePack, LexicalUnit } from './types'

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy'

/** Samples kept in a unit's rolling RT and outcome windows. */
export const ROLLING_WINDOW = 20
export const DEFAULT_IMPLICIT_CREDIT = 0.6
/** Keeps implicit credit strictly below 85% of an explicit "Good". */
export const MAX_IMPLICIT_CREDIT = 0.84

const MS_PER_DAY = 86_400_000

const GRADES: Record<ReviewRating, Grade> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
}

// Same-day learning steps are off: session pacing belongs to the planner.
const scheduler = fsrs({ enable_fuzz: false, enable_short_term: false })

/** State of a unit that has never been reviewed. */
export function createFsrsState(): FsrsState {
  return {
    difficulty: 0,
    stability: 0,
    activeStability: 0,
    lastReviewIso: null,
    reps: 0,
    lapses: 0,
  }
}

/** Fractional days, floored at 0 in case the device clock moved backwards. */
function elapsedDays(lastReviewIso: string, now: Date): number {
  return Math.max(0, (now.getTime() - Date.parse(lastReviewIso)) / MS_PER_DAY)
}

export const appendToWindow = <T>(window: readonly T[], value: T): T[] =>
  [...window, value].slice(-ROLLING_WINDOW)

/** One explicit review step, for anything that is scheduled with FSRS. */
export function reviewFsrsState(previous: FsrsState, rating: ReviewRating, now: Date): FsrsState {
  const { difficulty, stability, lastReviewIso } = previous
  const isFirstReview = lastReviewIso === null
  const memory = scheduler.next_state(
    isFirstReview ? null : { difficulty, stability },
    isFirstReview ? 0 : elapsedDays(lastReviewIso, now),
    GRADES[rating],
  )
  return {
    difficulty: memory.difficulty,
    stability: memory.stability,
    activeStability: memory.stability,
    lastReviewIso: now.toISOString(),
    reps: previous.reps + 1,
    // Failing an item on first sight is not forgetting it.
    lapses: previous.lapses + (rating === 'again' && !isFirstReview ? 1 : 0),
  }
}

/**
 * Records that the learner passed Errorless Intro. This is exposure, not a test, so no
 * review, outcome or reaction time is written.
 */
export function markUnitIntroduced(unit: LexicalUnit, now: Date): LexicalUnit {
  if (unit.introducedAtIso !== null) return unit
  return {
    ...unit,
    introducedAtIso: now.toISOString(),
    stage: unit.stage === 'target_i_plus_1' ? 'declarative' : unit.stage,
  }
}

/** @throws if the unit has not passed Errorless Intro. */
export function applyActiveReview(
  unit: LexicalUnit,
  rating: ReviewRating,
  opts: {
    now: Date
    rtMs?: number
    isCorrect: boolean
    thresholds: LanguagePack['thresholds']
  },
): LexicalUnit {
  const { now, rtMs, isCorrect, thresholds } = opts
  if (unit.introducedAtIso === null) {
    throw new Error(`Unit "${unit.id}" must pass Errorless Intro before active review`)
  }
  const isLapse = rating === 'again'

  // Error RTs measure confusion, not access speed, so only correct responses count.
  const isUsableRt = isCorrect && rtMs !== undefined && filterValidRtSamples([rtMs]).length === 1
  const recentRtMs = isUsableRt ? appendToWindow(unit.recentRtMs, rtMs) : unit.recentRtMs
  const recentOutcomes = appendToWindow(unit.recentOutcomes, isCorrect && !isLapse)
  const { meanRtMs, cvrt } = computeRtStats(recentRtMs, MIN_SAMPLES_UNIT)

  const reviewed: LexicalUnit = {
    ...unit,
    fsrs: reviewFsrsState(unit.fsrs, rating, now),
    recentRtMs,
    recentOutcomes,
    meanRtMs,
    cvrt,
  }

  if (isLapse) {
    return { ...reviewed, stage: unit.stage === 'automated' ? 'declarative' : unit.stage }
  }

  const accuracy = recentOutcomes.filter(Boolean).length / recentOutcomes.length
  const stage = resolveStageTransition(
    unit.stage,
    evaluateUnitStage(reviewed, accuracy, thresholds),
    'active',
  )
  return {
    ...reviewed,
    stage,
    firstAutomatedIso:
      unit.firstAutomatedIso ?? (stage === 'automated' ? now.toISOString() : null),
  }
}

/**
 * FIRe: fractional credit for meeting a known unit while reading with comprehension.
 *
 * Credit is measured from the last active review, so repeated readings never add up to
 * more than one capped step. `lastReviewIso` stays put: moving it would postpone the next
 * review by more than the credit is worth. RT data and stage are never touched.
 */
export function applyImplicitReadingCredit(
  unit: LexicalUnit,
  opts: { now: Date; comprehensionPassed: boolean; creditFactor?: number },
): LexicalUnit {
  const { now, comprehensionPassed, creditFactor = DEFAULT_IMPLICIT_CREDIT } = opts
  const { difficulty, stability, activeStability, lastReviewIso } = unit.fsrs
  if (!comprehensionPassed || unit.stage === 'target_i_plus_1' || lastReviewIso === null) {
    return unit
  }

  const good = scheduler.next_state(
    { difficulty, stability: activeStability },
    elapsedDays(lastReviewIso, now),
    Rating.Good,
  )
  const deltaGood = Math.max(0, good.stability - activeStability)
  const factor = Math.min(Math.max(creditFactor, 0), MAX_IMPLICIT_CREDIT)
  const credited = activeStability + factor * deltaGood
  if (credited <= stability) return unit
  return { ...unit, fsrs: { ...unit.fsrs, stability: credited } }
}

/** A lexical unit or a sentence pattern. */
type Scheduled = Pick<LexicalUnit, 'fsrs'>

/** Probability of recall (0–1); 0 for an item that was never reviewed. */
export function getRetrievability(unit: Scheduled, now: Date): number {
  const { lastReviewIso, stability } = unit.fsrs
  if (lastReviewIso === null) return 0
  return scheduler.forgetting_curve(elapsedDays(lastReviewIso, now), stability)
}

/** Never-reviewed items count as due. */
export function isUnitDue(unit: Scheduled, now: Date, targetRetention = 0.9): boolean {
  return getRetrievability(unit, now) <= targetRetention
}
