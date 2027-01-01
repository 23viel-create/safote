import { useMemo } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { type StageJumpPlan, buildStageJumpPlan } from '../../engine/assessments'
import {
  type DailyPlan,
  type SessionPlan,
  buildDailyPlan,
  buildTrackSession,
} from '../../engine/conductor'
import {
  type ProgressionInput,
  type ProgressionSnapshot,
  computeProgressionSnapshot,
} from '../../engine/levels'
import type { TrackId } from '../../engine/types'
import { patternCostsOf } from '../patterns/patternCosts'
import { useLearner } from './LearnerContext'

export interface Coach {
  snapshot: ProgressionSnapshot
  plan: DailyPlan
  /** A short session for one track; `null` at its cap or without anything to practice. */
  planTrack(trackId: TrackId): SessionPlan | null
  /** Test of what the next stage still lacks; `null` at the last stage. */
  stageJump: StageJumpPlan | null
  /** How things stand once data that was only just saved is included. */
  snapshotWith(overrides: Partial<ProgressionInput>): ProgressionSnapshot
}

/** The active language's stage and today's plan, recomputed whenever its data changes. */
export function useCoach(): Coach {
  const pack = useActivePack()
  const {
    seed: { foundations: foundationCards, patterns: patternItems, probePassages },
    units,
    patterns,
    retired,
    foundations,
    letters,
    assessment,
    probes,
    probeExposures,
    passages,
    hvptAccuracy: hvptStats,
    sessionLogs: sessions,
  } = useLearner()
  return useMemo(() => {
    const data = {
      pack,
      foundationCards,
      foundations,
      letters,
      assessment,
      units,
      patterns,
      probes,
      passages,
      hvptStats,
      sessions,
      now: new Date(),
    }
    // What a newer pack no longer teaches was still learned, so it goes on counting.
    const snapshotOf = (input: ProgressionInput) =>
      computeProgressionSnapshot({
        ...input,
        units: [...input.units, ...retired.units],
        patterns: [...input.patterns, ...retired.patterns],
      })
    const snapshot = snapshotOf(data)
    const input = { ...data, patternCosts: patternCostsOf(patternItems), progression: snapshot }
    return {
      snapshot,
      plan: buildDailyPlan(input),
      planTrack: (trackId: TrackId) => buildTrackSession(input, trackId),
      stageJump: buildStageJumpPlan({ ...input, probePassages, probeExposures }),
      snapshotWith: (overrides: Partial<ProgressionInput>) =>
        snapshotOf({ ...data, ...overrides }),
    }
  }, [
    pack,
    foundationCards,
    patternItems,
    probePassages,
    foundations,
    letters,
    assessment,
    units,
    patterns,
    retired,
    probes,
    probeExposures,
    passages,
    hvptStats,
    sessions,
  ])
}
