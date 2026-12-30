import { useActivePack } from '../../components/ActivePackContext'
import { retrievalPace } from '../../engine/drills'

/**
 * How long a right answer took, in packs that train reflexes. It encourages and never counts:
 * levels and schedules do not read it, and a wrong answer shows no time.
 */
export function ResponseLatency({ rtMs }: { rtMs: number | null }) {
  const { showResponseLatency } = useActivePack()
  if (!showResponseLatency || rtMs === null) return null
  const isAutomatic = retrievalPace(rtMs) === 'automatic'
  return (
    <span data-latency={isAutomatic ? 'automatic' : 'building'} className="block text-sm font-normal text-muted">
      {`${(rtMs / 1000).toFixed(1)} שנ׳ · ${isAutomatic ? 'שליפה אוטומטית' : 'שווה לחזק אוטומציה'}`}
    </span>
  )
}
