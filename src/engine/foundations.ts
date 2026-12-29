import type {
  FoundationCardRef,
  FoundationLessonProgress,
  LexicalUnit,
  TrackId,
} from './types'

/**
 * Foundation cards explain the basics that everything else rests on. They are always optional:
 * a card can be practiced, marked as known, or left for later.
 */

/** Share of right answers in one micro-drill that completes a card. */
export const FOUNDATION_MASTERY_ACCURACY = 0.8

/** State of a card that was never opened. It is stored only once something happens. */
export const createFoundationProgress = (
  id: string,
  pairId: string,
  now: Date,
): FoundationLessonProgress => ({
  id,
  pairId,
  status: 'unseen',
  attempts: 0,
  bestAccuracy: null,
  updatedAtIso: now.toISOString(),
})

/** The explanation was opened. Says nothing about knowledge, so it earns no level. */
export function markFoundationStudied(
  progress: FoundationLessonProgress,
  now: Date,
): FoundationLessonProgress {
  if (progress.status !== 'unseen') return progress
  return { ...progress, status: 'studied', updatedAtIso: now.toISOString() }
}

/** One completed micro-drill. A weak result never takes back what a card has earned. */
export function recordFoundationDrillResult(
  progress: FoundationLessonProgress,
  accuracy: number,
  now: Date,
): FoundationLessonProgress {
  const status =
    accuracy >= FOUNDATION_MASTERY_ACCURACY
      ? 'mastered'
      : progress.status === 'unseen'
        ? 'studied'
        : progress.status
  return {
    ...progress,
    status,
    attempts: progress.attempts + 1,
    bestAccuracy: Math.max(progress.bestAccuracy ?? 0, accuracy),
    updatedAtIso: now.toISOString(),
  }
}

/** The learner says they know this already. A mastered card stays mastered. */
export function markFoundationSkippedKnown(
  progress: FoundationLessonProgress,
  now: Date,
): FoundationLessonProgress {
  if (isFoundationDone(progress)) return progress
  return { ...progress, status: 'skipped_known', updatedAtIso: now.toISOString() }
}

/** A check showed what the card teaches. A card that is done already stays as it is. */
export function markFoundationTestedOut(
  progress: FoundationLessonProgress,
  now: Date,
): FoundationLessonProgress {
  if (isFoundationDone(progress)) return progress
  return { ...progress, status: 'tested_out', updatedAtIso: now.toISOString() }
}

/** Mastered, tested out of or marked as known: in every case there is no need to come back to it. */
export const isFoundationDone = (
  progress: Pick<FoundationLessonProgress, 'status'> | undefined,
): boolean =>
  progress?.status === 'mastered' ||
  progress?.status === 'skipped_known' ||
  progress?.status === 'tested_out'

/**
 * The next open card of a track.
 *
 * @param after Id of a card to continue from. Cards before it come last, so that going on
 *   always moves forward first.
 */
export function selectNextFoundation<T extends FoundationCardRef>(
  cards: readonly T[],
  progress: readonly FoundationLessonProgress[],
  trackId: TrackId,
  after?: string,
): T | null {
  const inTrack = cards
    .filter((card) => card.trackId === trackId)
    .sort((a, b) => a.order - b.order)
  const start = inTrack.findIndex(({ id }) => id === after) + 1
  const done = new Set(progress.filter(isFoundationDone).map(({ id }) => id))
  return (
    [...inTrack.slice(start), ...inTrack.slice(0, start)].find(
      ({ id }) => id !== after && !done.has(id),
    ) ?? null
  )
}

/** Something practiced in a drill that a foundation card may explain. */
export type FoundationSubject =
  | { kind: 'unit'; unit: Pick<LexicalUnit, 'id' | 'transferTrapTag'> }
  | { kind: 'sound'; contrastId: string }
  | { kind: 'pattern'; patternId: string }

/** From the most specific to the most general. */
function tagsOf(subject: FoundationSubject): string[] {
  switch (subject.kind) {
    case 'unit': {
      const { id, transferTrapTag } = subject.unit
      return [`unit:${id}`, ...(transferTrapTag ? [`trap:${transferTrapTag}`] : [])]
    }
    case 'sound':
      return [`sound:${subject.contrastId}`]
    case 'pattern':
      return [`pattern:${subject.patternId}`]
  }
}

/** The card that explains what an exercise is about; `null` if none does. */
export function findRelatedFoundationId(
  subject: FoundationSubject,
  cards: readonly Pick<FoundationCardRef, 'id' | 'relatedTags'>[],
): string | null {
  for (const tag of tagsOf(subject)) {
    const card = cards.find(({ relatedTags }) => relatedTags.includes(tag))
    if (card) return card.id
  }
  return null
}
