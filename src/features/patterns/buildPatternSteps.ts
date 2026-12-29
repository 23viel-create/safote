import type { PlannedPattern } from '../../engine/conductor'
import type { PatternKind, SentencePatternProgress } from '../../engine/types'
import type { SentencePatternItem } from '../../languages'

export interface PatternStep {
  kind: 'intro' | Exclude<PatternKind, 'call_and_response'>
  patternId: string
  /** Position of the drill or sentence within the pattern's content. */
  itemIndex: number
  reasonL1: string
}

export interface PatternLoad {
  slotsPerPattern: number
  imitationsPerPattern: number
}

/** About a minute, for a short session. */
export const SHORT_LOAD: PatternLoad = { slotsPerPattern: 4, imitationsPerPattern: 0 }
/** Two to three minutes for two patterns, between reading and free speaking. */
export const BRIDGE_LOAD: PatternLoad = { slotsPerPattern: 4, imitationsPerPattern: 1 }
/** Everything a pattern has. */
export const FULL_LOAD: PatternLoad = { slotsPerPattern: 5, imitationsPerPattern: 2 }

/**
 * Finishes one pattern before the next: intro if needed, then its slots, then repeating whole
 * sentences. Later sessions continue where the last one stopped, so the content rotates.
 */
export function buildPatternSteps(
  planned: readonly PlannedPattern[],
  items: readonly SentencePatternItem[],
  progress: readonly SentencePatternProgress[],
  { slotsPerPattern, imitationsPerPattern }: PatternLoad,
): PatternStep[] {
  return planned.flatMap(({ patternId, needsIntro, reasonL1 }) => {
    const item = items.find(({ id }) => id === patternId)
    if (!item) return []
    const reps = progress.find(({ id }) => id === patternId)?.fsrs.reps ?? 0
    const take = (kind: PatternStep['kind'], length: number, count: number, offset: number) =>
      Array.from({ length: Math.min(count, length) }, (_, i): PatternStep => ({
        kind,
        patternId,
        itemIndex: (offset + i) % length,
        reasonL1,
      }))
    return [
      ...(needsIntro ? take('intro', 1, 1, 0) : []),
      ...take('chunk_slot', item.drills.length, slotsPerPattern, reps),
      ...take(
        'elicited_imitation',
        item.imitations.length,
        imitationsPerPattern,
        // Only slots count as reviews, so this advances once per practiced session.
        Math.floor(reps / Math.max(1, slotsPerPattern)),
      ),
    ]
  })
}
