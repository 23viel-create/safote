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
  opts: { now: Date; isCorrect: boolean },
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
): PatternSelection[] {
  const byMemory = (a: SentencePatternProgress, b: SentencePatternProgress) =>
    getRetrievability(a, now) - getRetrievability(b, now)
  const introduced = patterns.filter((pattern) => pattern.introducedAtIso !== null)
  const due = introduced.filter((pattern) => isUnitDue(pattern, now)).sort(byMemory)
  const unmastered = introduced
    .filter((pattern) => !isUnitDue(pattern, now) && pattern.stage !== 'automated')
    .sort(byMemory)
  // New patterns keep the order of the seed pack, which goes from common to subtle.
  const fresh = patterns.filter((pattern) => pattern.introducedAtIso === null).slice(0, maxIntros)

  return [...due, ...fresh, ...unmastered].slice(0, Math.max(0, maxPatterns)).map((pattern) => ({
    pattern,
    needsIntro: pattern.introducedAtIso === null,
    isDue: due.includes(pattern),
  }))
}

/** Marks an open slot in a drill's frame: `It ___ on ___.` */
export const SLOT = '___'

export const countFrameSlots = (frame: string) => frame.split(SLOT).length - 1

export function fillFrame(frame: string, fills: readonly string[]): string {
  let next = 0
  return frame.replaceAll(SLOT, (blank) => fills[next++] ?? blank)
}

/** Ignores case, punctuation and spacing. Apostrophes stay, since they can change a word. */
export function normalizeAnswer(text: string): string {
  return text
    .normalize('NFC')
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
 */
export function evaluateChunkSlot(
  fills: readonly string[],
  acceptedVariants: readonly (readonly string[])[],
): ChunkSlotResult {
  const given = fills.map(normalizeAnswer)
  const results = acceptedVariants.map((expected): ChunkSlotResult => {
    const slotResults = expected.map((chunk, i) => normalizeAnswer(chunk) === given[i])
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
