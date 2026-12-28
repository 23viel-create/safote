import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { ScreenHeader } from '../../components/ScreenHeader'
import { type ReadingMeasurement, type SemanticTrial, buildProbe } from '../../engine/probe'
import { getProbeStatus } from '../../engine/probeSchedule'
import type { WeeklyTransferProbe } from '../../engine/types'
import type { FluencyEstimate } from '../../engine/vad'
import { useLearner } from '../learner/LearnerContext'
import { useScrollToTop } from '../shared/useScrollToTop'
import { ProbeResult } from './ProbeResult'
import { SemanticTrials } from './SemanticTrials'
import { SpeechStep } from './SpeechStep'
import { UnseenReading } from './UnseenReading'

const PLANNED_TRIALS = 24

/** Reading, quick decisions, then a spoken summary. Saved only when all three are over. */
export function WeeklyProbe({ onClose }: { onClose: () => void }) {
  const pack = useActivePack()
  const { probes, saveProbe } = useLearner()
  const [reading, setReading] = useState<ReadingMeasurement | null>(null)
  const [trials, setTrials] = useState<SemanticTrial[] | null>(null)
  const [saved, setSaved] = useState<WeeklyTransferProbe | null>(null)
  const step = !reading ? 1 : !trials ? 2 : 3

  useScrollToTop(saved ? 'saved' : step)

  const finish = (fluency: FluencyEstimate | null) => {
    if (!reading || !trials) return
    const now = new Date()
    const weekNumber = getProbeStatus(probes, now).nextWeekNumber
    const probe = buildProbe({ pack, weekNumber, now, reading, trials, fluency })
    saveProbe(probe)
    setSaved(probe)
  }

  return (
    <>
      <ScreenHeader
        title={saved ? 'בדיקה שבועית' : `בדיקה שבועית · ${step} מתוך 3`}
        closeLabel="יציאה"
        onClose={saved ? undefined : onClose}
        progress={saved ? 1 : (step - 1) / 3}
      />
      <main className="flex flex-1 flex-col pb-5">
        {saved ? (
          <ProbeResult
            title="הבדיקה נשמרה"
            detail="המגמה לאורך זמן מופיעה במסך ההתקדמות. מדידה אחת יכולה לנוע לכאן או לכאן."
            probe={saved}
            metricIds={[
              'unseenReadingSpeed',
              'semanticMeanRtMs',
              'semanticCvrt',
              'meanLengthOfRun',
              'midClausePausesPerMin',
            ]}
            onClose={onClose}
          />
        ) : step === 1 ? (
          <UnseenReading onDone={setReading} />
        ) : step === 2 ? (
          <SemanticTrials plannedCount={PLANNED_TRIALS} onDone={setTrials} />
        ) : (
          <SpeechStep onDone={finish} />
        )}
      </main>
    </>
  )
}
