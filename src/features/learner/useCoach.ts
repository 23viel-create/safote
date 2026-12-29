import { useMemo } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import {
  type DailyPlan,
  type SessionPlan,
  buildDailyPlan,
  buildTrackSession,
} from '../../engine/conductor'
import { type ProgressionSnapshot, computeProgressionSnapshot } from '../../engine/levels'
import type { TrackId } from '../../engine/types'
import { useLearner } from './LearnerContext'

export interface Coach {
  snapshot: ProgressionSnapshot
  plan: DailyPlan
  /** A short session for one track; `null` at its cap or without anything to practice. */
  planTrack(trackId: TrackId): SessionPlan | null
}

/** The active language's stage and today's plan, recomputed whenever its data changes. */
export function useCoach(): Coach {
  const pack = useActivePack()
  const {
    seed: { foundations: foundationCards },
    units,
    patterns,
    foundations,
    probes,
    passages,
    hvptAccuracy: hvptStats,
    sessionLogs: sessions,
  } = useLearner()
  return useMemo(() => {
    const data = {
      pack,
      foundationCards,
      foundations,
      units,
      patterns,
      probes,
      passages,
      hvptStats,
      sessions,
      now: new Date(),
    }
    const snapshot = computeProgressionSnapshot(data)
    const input = { ...data, progression: snapshot }
    return {
      snapshot,
      plan: buildDailyPlan(input),
      planTrack: (trackId: TrackId) => buildTrackSession(input, trackId),
    }
  }, [pack, foundationCards, foundations, units, patterns, probes, passages, hvptStats, sessions])
}
