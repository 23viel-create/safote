import { automatedWordsGoal, type ProgressionSnapshot } from './levels'
import type { LanguagePack, LexicalUnit, TrackId } from './types'

/** How the learner stands at one moment, taken before an exercise and again after it. */
export interface ProgressMark {
  snapshot: ProgressionSnapshot
  units: readonly LexicalUnit[]
}

/** One thing that went up. The two ratios place it on a bar, and never leave 0..1. */
interface Rise {
  from: number
  to: number
  fromRatio01: number
  toRatio01: number
}

export type ProgressDelta =
  | (Rise & {
      /** `from` and `to` are official stages. */
      kind: 'new_stage'
    })
  | (Rise & {
      /** `from` and `to` are shares of the way to `nextStage`. */
      kind: 'stage_progress'
      nextStage: number
    })
  | (Rise & {
      /** `from` and `to` are exact levels, including the part of a level still being earned. */
      kind: 'track'
      trackId: TrackId
      /** It is earned, but counts only from a later stage on. */
      isBanked: boolean
    })
  | (Rise & {
      kind: 'automated_words'
      goal: number
    })

/** Rounding errors are no progress. */
const EPSILON = 1e-6
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

const automatedCount = (units: readonly LexicalUnit[]) =>
  units.filter(({ firstAutomatedIso }) => firstAutomatedIso !== null).length

/** Everything that went up between two marks, and nothing that did not. */
export function computeProgressDeltas(
  pack: Pick<LanguagePack, 'stages' | 'tracks'>,
  before: ProgressMark,
  after: ProgressMark,
): ProgressDelta[] {
  const deltas: ProgressDelta[] = []
  const [was, is] = [before.snapshot, after.snapshot]

  if (is.currentStage > was.currentStage) {
    deltas.push({
      kind: 'new_stage',
      from: was.currentStage,
      to: is.currentStage,
      fromRatio01: was.progressToNext,
      toRatio01: 1,
    })
  } else if (is.nextStage !== null && is.progressToNext > was.progressToNext + EPSILON) {
    deltas.push({
      kind: 'stage_progress',
      nextStage: is.nextStage,
      from: was.progressToNext,
      to: is.progressToNext,
      fromRatio01: was.progressToNext,
      toRatio01: is.progressToNext,
    })
  }

  for (const track of is.tracks) {
    const earlier = was.tracks.find(({ id }) => id === track.id)
    if (!earlier || track.score <= earlier.score + EPSILON) continue
    // The bar spans the part of the track being worked on, so that a small step can be seen.
    const start = Math.min(earlier.prevStageReq, Math.floor(earlier.score))
    const end = Math.max(earlier.nextStageReq, Math.ceil(track.score), start + 1)
    const ratio = (score: number) => clamp01((score - start) / (end - start))
    deltas.push({
      kind: 'track',
      trackId: track.id,
      from: earlier.score,
      to: track.score,
      fromRatio01: ratio(earlier.score),
      toRatio01: ratio(track.score),
      isBanked: track.score > track.unlockableCapLevel,
    })
  }

  const [from, to] = [automatedCount(before.units), automatedCount(after.units)]
  if (to > from) {
    const goal = Math.max(to, automatedWordsGoal(pack, was))
    deltas.push({
      kind: 'automated_words',
      from,
      to,
      goal,
      fromRatio01: from / goal,
      toRatio01: to / goal,
    })
  }
  return deltas
}
