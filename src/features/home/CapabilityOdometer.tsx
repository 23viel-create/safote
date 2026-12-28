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

/**
 * Four stages that only fill up. No dates, no streaks, nothing to lose.
 * `isCompact` shows one row of bars and names only the stage in progress.
 */
export function CapabilityOdometer({ isCompact = false }: { isCompact?: boolean }) {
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

  const stages = milestones.map(({ id, progress }) => {
    const percent = Math.floor(progress * 100)
    return {
      id,
      percent,
      bar: (
        <div
          role="progressbar"
          aria-label={LABELS[id]}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className={`overflow-hidden rounded-full bg-line ${isCompact ? 'h-1.5' : 'h-2.5'}`}
        >
          <div
            className="animate-fill h-full rounded-full bg-accent"
            style={{ width: `${percent}%` }}
          />
        </div>
      ),
    }
  })

  if (isCompact) {
    const current = stages.find(({ percent }) => percent < 100)
    return (
      <div>
        <ul className="grid grid-cols-4 gap-1.5">
          {stages.map(({ id, bar }) => (
            <li key={id}>{bar}</li>
          ))}
        </ul>
        <p className="mt-2.5 text-sm text-muted">
          {current ? `${LABELS[current.id]}: ${current.percent}%` : 'כל ארבע התחנות מלאות'}
        </p>
      </div>
    )
  }

  return (
    <section
      aria-labelledby="odometer-heading"
      className="rounded-2xl border border-line bg-surface p-5"
    >
      <h2 id="odometer-heading" className="font-semibold">
        ארבע תחנות
      </h2>
      <ol className="mt-4 flex flex-col gap-4">
        {stages.map(({ id, percent, bar }) => (
          <li key={id}>
            <p className="mb-1.5 flex items-baseline justify-between gap-2">
              {LABELS[id]}
              <span className="text-sm text-muted tabular-nums">
                {isMeasured[id] ? `${percent}%` : 'בהמשך'}
              </span>
            </p>
            {bar}
          </li>
        ))}
      </ol>
      {estimatedWeeksToNextMilestone !== null && (
        <p className="mt-4 text-sm text-muted">
          בקצב הנוכחי, התחנה הבאה בעוד כ-{estimatedWeeksToNextMilestone} שבועות
        </p>
      )}
    </section>
  )
}
