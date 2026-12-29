import { useActivePack } from '../../components/ActivePackContext'
import { countsForReading } from '../../engine/probe'
import { automatedWordsGoal } from '../../engine/levels'
import { type MilestoneId, computeMilestones } from '../../engine/milestones'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'

const LABELS: Record<MilestoneId, string> = {
  core_lexical_automatization: 'מילים שנשלפות מיד',
  fluent_unseen_reading: 'קריאה שוטפת',
  stable_rapid_processing: 'הבנה מהירה ויציבה',
  connected_spoken_fluency: 'דיבור רציף',
}

/**
 * Gains relative to the learner's own first check. They only fill up: no dates, no streaks,
 * nothing to lose. The level scale is the main measure; this is a detail of Advanced Mode.
 */
export function CapabilityOdometer() {
  const pack = useActivePack()
  const { thresholds, milestoneTargets } = pack
  const { snapshot } = useCoach()
  const { units, probes, sessionLogs } = useLearner()
  const wordsGoal = automatedWordsGoal(pack, snapshot)
  const words = units.filter((unit) => unit.firstAutomatedIso !== null).length
  const { milestones, estimatedWeeksToNextMilestone } = computeMilestones({
    units,
    probes,
    sessionLogs,
    thresholds,
    targets: milestoneTargets,
    wordsGoal,
    now: new Date(),
  })

  const isMeasured: Record<MilestoneId, boolean> = {
    core_lexical_automatization: true,
    fluent_unseen_reading: probes.some((probe) => countsForReading(probe, thresholds)),
    stable_rapid_processing: probes.some((probe) => probe.semanticCvrt !== null),
    connected_spoken_fluency: probes.some((probe) => probe.meanLengthOfRun !== null),
  }

  const valueOf = (id: MilestoneId, percent: number) => {
    if (!isMeasured[id]) return 'בהמשך'
    if (id !== 'core_lexical_automatization') return `${percent}%`
    return words < wordsGoal ? `${words} מתוך ${wordsGoal}` : `${words}, היעד הושג`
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
          className="h-2.5 overflow-hidden rounded-full bg-line"
        >
          <div
            className="animate-fill h-full rounded-full bg-accent"
            style={{ width: `${percent}%` }}
          />
        </div>
      ),
    }
  })

  return (
    <section
      aria-labelledby="odometer-heading"
      className="rounded-2xl border border-line bg-surface p-5"
    >
      <h2 id="odometer-heading" className="font-semibold">
        מול נקודת הפתיחה שלכם
      </h2>
      <ol className="mt-4 flex flex-col gap-4">
        {stages.map(({ id, percent, bar }) => (
          <li key={id}>
            <p className="mb-1.5 flex items-baseline justify-between gap-2">
              {LABELS[id]}
              <span className="text-sm text-muted tabular-nums">
                {valueOf(id, percent)}
              </span>
            </p>
            {bar}
          </li>
        ))}
      </ol>
      {estimatedWeeksToNextMilestone !== null && (
        <p className="mt-4 text-sm text-muted">
          בקצב הנוכחי, היעד הבא בעוד כ-{estimatedWeeksToNextMilestone} שבועות
        </p>
      )}
    </section>
  )
}
