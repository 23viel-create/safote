import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton } from '../../components/buttons'
import { countsForReading } from '../../engine/probe'
import type { NorthStarId } from '../../engine/probeSchedule'
import type { WeeklyTransferProbe } from '../../engine/types'
import { PlainTrends } from '../dashboard/PlainTrends'
import { metricViews } from '../dashboard/metrics'
import { useCoach } from '../learner/useCoach'
import { StageCard } from '../progress/StageCard'
import { usePreferences } from '../settings/PreferencesContext'

interface ProbeNumbersProps {
  probe: WeeklyTransferProbe
  metricIds: readonly NorthStarId[]
}

/** The result of a weekly probe: place on the scale and what changed, in words. */
export function ProbeResult({ onClose, ...numbers }: ProbeNumbersProps & { onClose: () => void }) {
  const { snapshot } = useCoach()
  const { advancedMetricsMode } = usePreferences()
  return (
    <section className="flex flex-1 flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold">הבדיקה נשמרה</h2>
        <p className="mt-1 text-muted">מדידה אחת יכולה לנוע לכאן או לכאן. מה שחשוב הוא הכיוון.</p>
      </div>
      <StageCard snapshot={snapshot} />
      <PlainTrends />
      {advancedMetricsMode && <ProbeNumbers {...numbers} />}
      <PrimaryButton className="mt-auto" onClick={onClose}>
        להמשיך
      </PrimaryButton>
    </section>
  )
}

/** What was measured, without judging it. For Advanced Mode. */
export function ProbeNumbers({ probe, metricIds }: ProbeNumbersProps) {
  const { thresholds, readingSpeedUnit } = useActivePack()
  const views = metricViews(thresholds, readingSpeedUnit)

  return (
      <dl className="divide-y divide-line">
        {metricIds.map((id) => {
          const value = probe[id]
          const isUncounted =
            id === 'unseenReadingSpeed' && value !== null && !countsForReading(probe, thresholds)
          return (
            <div key={id} className="flex items-baseline justify-between gap-3 py-3">
              <dt>
                {views[id].label}
                <span className="block text-sm text-muted">{views[id].unit}</span>
              </dt>
              <dd className="text-end text-lg font-semibold">
                {value === null ? (
                  <span className="text-sm font-normal text-muted">לא נמדד הפעם</span>
                ) : (
                  views[id].format(value)
                )}
                {isUncounted && (
                  <span className="block text-sm font-normal text-muted">לא נספר במגמה</span>
                )}
              </dd>
            </div>
          )
        })}
      </dl>
  )
}
