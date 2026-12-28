import { useActivePack } from '../../components/ActivePackContext'
import { countsForReading } from '../../engine/probe'
import { type MilestoneId, computeMilestones } from '../../engine/milestones'
import { useLearner } from '../learner/LearnerContext'

const LABELS: Record<MilestoneId, string> = {
  core_lexical_automatization: 'מילים שנשלפות מיד',
  fluent_unseen_reading: 'קריאה שוטפת',
  stable_rapid_processing: 'הבנה מהירה ויציבה',
  connected_spoken_fluency: 'דיבור רציף',
}

/** Progress that only accumulates. No dates, no streaks, nothing to lose. */
export function CapabilityOdometer() {
  const { thresholds, milestoneTargets } = useActivePack()
  const { units, probes, sessionLogs } = useLearner()
  const { milestones, estimatedWeeksToNextMilestone } = computeMilestones({
    units,
    probes,
    sessionLogs,
    thresholds,
    targets: milestoneTargets,
    now: new Date(),
  })

  const isMeasured: Record<MilestoneId, boolean> = {
    core_lexical_automatization: true,
    fluent_unseen_reading: probes.some((probe) => countsForReading(probe, thresholds)),
    stable_rapid_processing: probes.some((probe) => probe.semanticCvrt !== null),
    connected_spoken_fluency: probes.some((probe) => probe.meanLengthOfRun !== null),
  }

  return (
    <section aria-label="התקדמות">
      <ul className="grid grid-cols-2 gap-x-5 gap-y-3">
        {milestones.map(({ id, progress }) => {
          const percent = Math.floor(progress * 100)
          return (
            <li key={id}>
              <p className="flex items-baseline justify-between gap-2 text-sm">
                {LABELS[id]}
                <span className="text-muted">{isMeasured[id] ? `${percent}%` : 'בהמשך'}</span>
              </p>
              <div
                role="progressbar"
                aria-label={LABELS[id]}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line"
              >
                <div className="h-full bg-accent" style={{ width: `${percent}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
      {estimatedWeeksToNextMilestone !== null && (
        <p className="mt-3 text-sm text-muted">
          בקצב הנוכחי, התחנה הבאה בעוד כ-{estimatedWeeksToNextMilestone} שבועות
        </p>
      )}
    </section>
  )
}
