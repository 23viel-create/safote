import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton } from '../../components/buttons'
import { countsForReading } from '../../engine/probe'
import type { NorthStarId } from '../../engine/probeSchedule'
import type { WeeklyTransferProbe } from '../../engine/types'
import { metricViews } from '../dashboard/metrics'

interface ProbeResultProps {
  title: string
  detail: string
  probe: WeeklyTransferProbe
  metricIds: readonly NorthStarId[]
  onClose: () => void
}

/** What was measured, without judging it. */
export function ProbeResult({ title, detail, probe, metricIds, onClose }: ProbeResultProps) {
  const { thresholds, readingSpeedUnit } = useActivePack()
  const views = metricViews(thresholds, readingSpeedUnit)

  return (
    <section className="flex flex-1 flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="mt-1 text-muted">{detail}</p>
      </div>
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
      <PrimaryButton className="mt-auto" onClick={onClose}>
        להמשיך
      </PrimaryButton>
    </section>
  )
}
