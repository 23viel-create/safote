import { useMemo } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { type DailyPlan, buildDailyPlan } from '../../engine/conductor'
import { type LevelSnapshot, computeLevelSnapshot } from '../../engine/levels'
import { useLearner } from './LearnerContext'

export interface Coach {
  snapshot: LevelSnapshot
  plan: DailyPlan
}

/** The active language's level and today's plan, recomputed whenever its data changes. */
export function useCoach(): Coach {
  const pack = useActivePack()
  const { units, patterns, probes, passages, hvptAccuracy, sessionLogs: sessions } = useLearner()
  return useMemo(() => {
    const data = { pack, units, patterns, probes, sessions, now: new Date() }
    const snapshot = computeLevelSnapshot(data)
    const plan = buildDailyPlan({
      ...data,
      levelSnapshot: snapshot,
      hvptStats: hvptAccuracy,
      passages,
    })
    return { snapshot, plan }
  }, [pack, units, patterns, probes, passages, hvptAccuracy, sessions])
}
