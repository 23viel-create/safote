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
    const snapshot = computeProgressionSnapshot(data)
    const input = { ...data, patternCosts: patternCostsOf(patternItems), progression: snapshot }
    return {
      snapshot,
      plan: buildDailyPlan(input),
      planTrack: (trackId: TrackId) => buildTrackSession(input, trackId),
      stageJump: buildStageJumpPlan({ ...input, probePassages, probeExposures }),
      snapshotWith: (overrides: Partial<ProgressionInput>) =>
        computeProgressionSnapshot({ ...data, ...overrides }),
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
    probes,
    probeExposures,
    passages,
    hvptStats,
    sessions,
  ])
}
