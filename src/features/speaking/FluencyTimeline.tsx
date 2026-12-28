import type { SpeechSegment } from '../../engine/vad'
import { layoutTimeline, timelineEndSec } from './timeline'

const WIDTH = 340
const HEIGHT = 28

export interface TimelineRow {
  label: string
  segments: readonly SpeechSegment[]
}

/** Rounds on one time scale, so that a pause of the same length looks the same in each. */
export function FluencyTimeline({ rows }: { rows: readonly TimelineRow[] }) {
  const scaleSec = Math.max(1, ...rows.map(({ segments }) => timelineEndSec(segments)))

  return (
    <figure className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-col gap-3">
        {rows.map(({ label, segments }) => {
          const hesitations = segments.filter(({ kind }) => kind === 'hesitation').length
          return (
            <div key={label}>
              <p className="flex justify-between text-sm">
                {label}
                <span className="text-muted">
                  {hesitations === 1 ? 'היסוס אחד' : `${hesitations} היסוסים`}
                </span>
              </p>
              {/* Time runs left to right, as in the charts. */}
              <svg
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                aria-hidden="true"
                className="mt-1 w-full"
              >
                {layoutTimeline(segments, scaleSec, WIDTH).map(({ kind, x, width }, i) => (
                  <rect
                    key={i}
                    x={x}
                    width={width}
                    y={kind === 'speech' ? 2 : 11}
                    height={kind === 'speech' ? 24 : 6}
                    rx={kind === 'speech' ? Math.min(3, width / 2) : 0}
                    className={kind === 'speech' ? 'fill-accent' : 'fill-edge'}
                  />
                ))}
              </svg>
            </div>
          )
        })}
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-4 w-2 rounded-sm bg-accent" /> דיבור
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1.5 w-4 bg-edge" /> היסוס
        </span>
        <span>רווח ריק: הפסקה בין משפטים</span>
      </figcaption>
    </figure>
  )
}
