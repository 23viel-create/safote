import { type PointerEvent, useId, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import type { NorthStarPoint, NorthStarTrend } from '../../engine/probeSchedule'
import type { MetricView } from './metrics'

const CARD = 'rounded-2xl border border-line bg-surface p-4'
const WIDTH = 340
const HEIGHT = 132
const PLOT = { left: 38, right: 326, top: 12, bottom: 108 }

/** Round steps that give two to four gridlines. */
function niceTicks(min: number, max: number): number[] {
  const rough = (max - min) / 3
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = magnitude * ([1, 2, 5, 10].find((factor) => factor * magnitude >= rough) ?? 10)
  const first = Math.ceil(min / step)
  return Array.from({ length: Math.floor(max / step) - first + 1 }, (_, i) => (first + i) * step)
}

interface TrendChartProps {
  trend: NorthStarTrend
  view: MetricView
}

/**
 * One metric over the learner's probes. Uncounted results are hollow marks on the axis: they
 * stay visible but touch neither the line nor the scale.
 */
export function TrendChart({ trend, view }: TrendChartProps) {
  const { l1Code } = useActivePack()
  const titleId = useId()
  const [selected, setSelected] = useState<number | null>(null)
  const { points, delta } = trend
  const { target, format } = view

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(l1Code, { day: 'numeric', month: 'numeric' })
  const heading = (
    <div className="flex items-baseline justify-between gap-3">
      <h3 id={titleId} className="font-semibold">
        {view.label}
      </h3>
      <span className="text-sm text-muted">{view.unit}</span>
    </div>
  )

  const measured = points.filter((point): point is NorthStarPoint & { value: number } => {
    return point.value !== null
  })
  const counted = measured.filter((point) => point.isCounted)
  const latest = counted.at(-1) ?? measured.at(-1)
  if (!latest) {
    return (
      <div className={CARD}>
        {heading}
        <p className="mt-2 text-sm text-muted">עוד אין מדידה.</p>
      </div>
    )
  }

  const scaleValues = [
    ...(counted.length > 0 ? counted : measured).map((point) => point.value),
    ...(target === undefined ? [] : [target]),
  ]
  const low = Math.min(...scaleValues)
  const high = Math.max(...scaleValues)
  const margin = (high - low || Math.abs(high) || 1) * 0.15
  const min = Math.max(0, low - margin)
  const max = high + margin

  const firstWeek = points[0]!.weekNumber
  const weekSpan = points.at(-1)!.weekNumber - firstWeek
  const x = ({ weekNumber }: NorthStarPoint) =>
    weekSpan === 0
      ? (PLOT.left + PLOT.right) / 2
      : PLOT.left + 8 + ((weekNumber - firstWeek) / weekSpan) * (PLOT.right - PLOT.left - 16)
  const y = (value: number) =>
    PLOT.bottom - ((value - min) / (max - min)) * (PLOT.bottom - PLOT.top)

  const shown = measured.find((point) => point.weekNumber === selected) ?? latest

  const selectNearest = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const pointerX = ((event.clientX - box.left) / box.width) * WIDTH
    const nearest = measured.reduce((a, b) =>
      Math.abs(x(b) - pointerX) < Math.abs(x(a) - pointerX) ? b : a,
    )
    setSelected(nearest.weekNumber)
  }

  return (
    <figure aria-labelledby={titleId} className={CARD}>
      {heading}
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm text-muted">
        <span className="text-3xl font-semibold text-ink tabular-nums">{format(shown.value)}</span>
        <span>{formatDate(shown.dateIso)}</span>
        {!shown.isCounted && <span>לא נספר</span>}
        {delta !== null && (
          <span className="ms-auto">
            <bdi dir="ltr">
              {delta < 0 ? '−' : '+'}
              {format(Math.abs(delta))}
            </bdi>{' '}
            מאז המדידה הראשונה
          </span>
        )}
      </p>

      {/* Time runs left to right, as in most charts, whatever the interface direction. */}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-labelledby={titleId}
        direction="ltr"
        className="mt-1 w-full touch-pan-y text-[11px]"
        onPointerDown={selectNearest}
        onPointerMove={selectNearest}
        onPointerLeave={(event) => {
          // Lifting a finger also counts as leaving, but a tapped point should stay selected.
          if (event.pointerType === 'mouse') setSelected(null)
        }}
      >
        {niceTicks(min, max).map((tick) => (
          <g key={tick}>
            <line
              x1={PLOT.left}
              x2={PLOT.right}
              y1={y(tick)}
              y2={y(tick)}
              className="stroke-line"
              strokeWidth={1}
            />
            <text x={PLOT.left - 6} y={y(tick) + 4} textAnchor="end" className="fill-muted">
              {format(tick)}
            </text>
          </g>
        ))}
        {target !== undefined && (
          <>
            <line
              x1={PLOT.left}
              x2={PLOT.right}
              y1={y(target)}
              y2={y(target)}
              className="stroke-muted"
              strokeWidth={1.5}
              strokeDasharray="5 4"
            />
            {/* The outline keeps the label readable where the trend crosses it. */}
            <text
              x={PLOT.left + 4}
              y={y(target) - 5}
              className="fill-ink stroke-surface"
              strokeWidth={4}
              paintOrder="stroke"
            >
              ≤ {format(target)}
            </text>
          </>
        )}
        {weekSpan > 0 && (
          <line
            x1={x(shown)}
            x2={x(shown)}
            y1={PLOT.top}
            y2={PLOT.bottom}
            className="stroke-line"
            strokeWidth={1}
          />
        )}
        <polyline
          points={counted.map((point) => `${x(point)},${y(point.value)}`).join(' ')}
          fill="none"
          className="stroke-accent"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {measured.map((point) =>
          point.isCounted ? (
            <circle
              key={point.weekNumber}
              cx={x(point)}
              cy={y(point.value)}
              r={point === shown ? 6 : 4.5}
              className="fill-accent stroke-surface"
              strokeWidth={2}
            />
          ) : (
            <circle
              key={point.weekNumber}
              cx={x(point)}
              cy={PLOT.bottom}
              r={4}
              className="fill-surface stroke-muted"
              strokeWidth={1.5}
            />
          ),
        )}
        <text x={x(points[0]!)} y={HEIGHT - 6} textAnchor="middle" className="fill-muted">
          {formatDate(points[0]!.dateIso)}
        </text>
        {weekSpan > 0 && (
          <text x={x(points.at(-1)!)} y={HEIGHT - 6} textAnchor="middle" className="fill-muted">
            {formatDate(points.at(-1)!.dateIso)}
          </text>
        )}
      </svg>
      {target !== undefined && (
        <figcaption className="text-sm text-muted">
          הקו המקווקו הוא היעד: עד {format(target)}
        </figcaption>
      )}
    </figure>
  )
}
