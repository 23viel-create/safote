import {
  type ReviewRating,
  appendToWindow,
  createFsrsState,
  getRetrievability,
  isUnitDue,
  reviewFsrsState,
} from './fsrs'
import type { SentencePatternProgress } from './types'

/** Latest outcomes that decide whether a pattern has become automatic. */
export const PATTERN_MASTERY_WINDOW = 10
const MASTERY_ACCURACY = 0.9
/**
 * Days of FSRS stability needed as well. Repeating a pattern within one day does not raise
 * its stability, so mastery always takes correct answers on separate days.
 */
export const MASTERY_STABILITY_DAYS = 7

/** Starting state of a pattern that has not been introduced. */
export function createPatternProgress(id: string, pairId: string): SentencePatternProgress {
  return {
    id,
    pairId,
    introducedAtIso: null,
    stage: 'target_i_plus_1',
    fsrs: createFsrsState(),
    recentOutcomes: [],
    firstAutomatedIso: null,
  }
}

/** Records that the learner passed Errorless Pattern Intro. It is not a review. */
export function markPatternIntroduced(
  pattern: SentencePatternProgress,
  now: Date,
): SentencePatternProgress {
  if (pattern.introducedAtIso !== null) return pattern
  return { ...pattern, introducedAtIso: now.toISOString(), stage: 'declarative' }
}

/**
 * One answer in an active drill. A lapse demotes an automatic pattern, but
 * `firstAutomatedIso` stays, so level progress does not fall with it.
 *
 * @throws if the pattern has not passed Errorless Pattern Intro.
 */
export function applyPatternReview(
  pattern: SentencePatternProgress,
  rating: ReviewRating,
  opts: {
    now: Date
    isCorrect: boolean
    /** False while the exercise asks for more than right answers, such as speed. */
    canAutomate?: boolean
  },
): SentencePatternProgress {
  if (pattern.introducedAtIso === null) {
    throw new Error(`Pattern "${pattern.id}" must pass Errorless Intro before active review`)
  }
  const isSuccess = opts.isCorrect && rating !== 'again'
  // A wrong answer is a lapse whatever rating came with it.
  const fsrs = reviewFsrsState(pattern.fsrs, isSuccess ? rating : 'again', opts.now)
  const recentOutcomes = appendToWindow(pattern.recentOutcomes, isSuccess)
  const latest = recentOutcomes.slice(-PATTERN_MASTERY_WINDOW)
  const isMastered =
    isSuccess &&
    opts.canAutomate !== false &&
    latest.length === PATTERN_MASTERY_WINDOW &&
    latest.filter(Boolean).length / latest.length >= MASTERY_ACCURACY &&
    fsrs.stability >= MASTERY_STABILITY_DAYS
  const isStillAutomated = pattern.stage === 'automated' && isSuccess
  const stage = isMastered || isStillAutomated ? 'automated' : 'declarative'
  return {
    ...pattern,
    fsrs,
    recentOutcomes,
    stage,
    firstAutomatedIso:
      pattern.firstAutomatedIso ?? (stage === 'automated' ? opts.now.toISOString() : null),
  }
}

export interface PatternSelection {
  pattern: SentencePatternProgress
  needsIntro: boolean
  isDue: boolean
}

/**
 * Patterns to practice now: due ones first, most forgotten first; then new ones; then those
 * that are not automatic yet. Automatic patterns return only when due.
 */
export function selectPatterns(
  patterns: readonly SentencePatternProgress[],
  now: Date,
  maxPatterns: number,
  maxIntros = 1,
  /** Share of a pattern's time that an item takes; short exchanges take less than 1. */
  costOf: (id: string) => number = () => 1,
): PatternSelection[] {
  const byMemory = (a: SentencePatternProgress, b: SentencePatternProgress) =>
    getRetrievability(a, now) - getRetrievability(b, now)
  const introduced = patterns.filter((pattern) => pattern.introducedAtIso !== null)
  const due = introduced.filter((pattern) => isUnitDue(pattern, now)).sort(byMemory)
  const unmastered = introduced
    .filter((pattern) => !isUnitDue(pattern, now) && pattern.stage !== 'automated')
    .sort(byMemory)
  // New patterns keep the order of the seed pack, which goes from common to subtle.
  const fresh = takeWithin(
    patterns.filter((pattern) => pattern.introducedAtIso === null),
    maxIntros,
    costOf,
  )

  return takeWithin([...due, ...fresh, ...unmastered], maxPatterns, costOf).map((pattern) => ({
    pattern,
    needsIntro: pattern.introducedAtIso === null,
    isDue: due.includes(pattern),
  }))
}

/** Leading items that fit the budget together. */
function takeWithin(
  patterns: readonly SentencePatternProgress[],
  budget: number,
  costOf: (id: string) => number,
): SentencePatternProgress[] {
  let used = 0
  const end = patterns.findIndex(({ id }) => (used += costOf(id)) > budget + 1e-9)
  return patterns.slice(0, end < 0 ? patterns.length : end)
}

/** Time allowed for the first replies to a call. */
export const CALL_LATENCY_START_MS = 2500
/** Faster than this, a reply comes as a reflex rather than as a translation. */
export const CALL_LATENCY_GOAL_MS = 800
/** Each reply in time shortens the next target to this share. */
const LATENCY_TIGHTENING = 0.8

export const latencyTargetOf = ({
  latencyTargetMs,
}: Pick<SentencePatternProgress, 'latencyTargetMs'>): number =>
  latencyTargetMs ?? CALL_LATENCY_START_MS

/** A target only ever gets shorter: a slow or wrong reply keeps it where it is. */
export const tightenLatencyTarget = (targetMs: number): number =>
  Math.max(CALL_LATENCY_GOAL_MS, Math.round(targetMs * LATENCY_TIGHTENING))

export interface CallResponse {
  /** From the end of the call to the first sound of the reply; `null` if it was not timed. */
  latencyMs: number | null
  /** The learner's own comparison with the model. Nothing here judges what was said. */
  isCorrect: boolean
}

export interface CallResponseScore {
  rating: ReviewRating
  isWithinTarget: boolean
}

export function scoreCallResponse(
  { latencyMs, isCorrect }: CallResponse,
  targetMs: number,
): CallResponseScore {
  // Starting before the call has ended is as fast as it gets.
  const latency = latencyMs === null ? null : Math.max(0, latencyMs)
  const isWithinTarget = latency !== null && latency <= targetMs
  if (!isCorrect) return { rating: 'again', isWithinTarget }
  if (!isWithinTarget) return { rating: 'hard', isWithinTarget }
  return { rating: latency < CALL_LATENCY_GOAL_MS ? 'easy' : 'good', isWithinTarget }
}

/**
 * One reply to a call: a review of the pattern, whose rating comes from the latency. The
 * pattern can become automatic only once the target has come down to the goal.
 *
 * @throws if the pattern has not passed Errorless Pattern Intro.
 */
export function applyCallResponse(
  pattern: SentencePatternProgress,
  response: CallResponse,
  now: Date,
): SentencePatternProgress {
  const targetMs = latencyTargetOf(pattern)
  const { rating, isWithinTarget } = scoreCallResponse(response, targetMs)
  const { latencyMs, isCorrect } = response
  const reviewed = applyPatternReview(pattern, rating, {
    now,
    isCorrect,
    canAutomate: isWithinTarget && targetMs === CALL_LATENCY_GOAL_MS,
  })
  const isTimedSuccess = isCorrect && latencyMs !== null
  return {
    ...reviewed,
    latencyTargetMs: isCorrect && isWithinTarget ? tightenLatencyTarget(targetMs) : targetMs,
    ...(isTimedSuccess && {
      bestLatencyMs: Math.min(pattern.bestLatencyMs ?? Infinity, Math.max(0, latencyMs)),
    }),
  }
}

/** Marks an open slot in a drill's frame: `It ___ on ___.` */
export const SLOT = '___'

export const countFrameSlots = (frame: string) => frame.split(SLOT).length - 1

export function fillFrame(frame: string, fills: readonly string[]): string {
  let next = 0
  return frame.replaceAll(SLOT, (blank) => fills[next++] ?? blank)
}

/**
 * Ignores case, punctuation, spacing and `optionalMarks`. Apostrophes stay, since they can
 * change a word.
 */
export function normalizeAnswer(text: string, optionalMarks = ''): string {
  return [...text.normalize('NFC')]
    .filter((char) => !optionalMarks.includes(char))
    .join('')
    .replace(/[‘’`´]/g, "'")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}'\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export interface ChunkSlotResult {
  isCorrect: boolean
  /** The accepted answer closest to what was given, and whether each slot matches it. */
  expected: readonly string[]
  slotResults: boolean[]
}

/**
 * Compares one chunk per slot with the accepted answers. The whole answer has to match a
 * single variant: parts of different variants do not add up to a sentence.
 *
 * @param optionalMarks Marks that the script allows to leave out.
 */
export function evaluateChunkSlot(
  fills: readonly string[],
  acceptedVariants: readonly (readonly string[])[],
  optionalMarks?: string,
): ChunkSlotResult {
  const normalize = (text: string) => normalizeAnswer(text, optionalMarks)
  const given = fills.map(normalize)
  const results = acceptedVariants.map((expected): ChunkSlotResult => {
    const slotResults = expected.map((chunk, i) => normalize(chunk) === given[i])
    const isCorrect = given.length === expected.length && slotResults.every(Boolean)
    return { isCorrect, expected, slotResults }
  })
  const [first, ...rest] = results
  if (!first) throw new Error('A chunk-slot drill needs at least one accepted answer')
  const hits = ({ slotResults }: ChunkSlotResult) => slotResults.filter(Boolean).length
  return rest.reduce(
    (best, result) =>
      hits(result) > hits(best)
        ? result
        : best,
    first,
  )
}
