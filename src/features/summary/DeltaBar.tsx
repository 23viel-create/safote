import { useEffect, useState } from 'react'
import type { DeltaText } from './deltaText'

/** Time to take in where things stood before the bar moves. */
const BEAT_MS = 250

interface DeltaBarProps {
  title: string
  text: DeltaText
  fromRatio01: number
  toRatio01: number
  note?: string
}

/** A bar that starts from where things stood and grows to where they stand now. */
export function DeltaBar({ title, text, fromRatio01, toRatio01, note }: DeltaBarProps) {
  const [hasMoved, setHasMoved] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setHasMoved(true), BEAT_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <li data-delta data-moved={hasMoved}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="min-w-0 font-semibold">{title}</h3>
        <p className="flex shrink-0 items-center gap-2 tabular-nums">
          <span>
            <span className="text-muted">
              <bdi>{text.before}</bdi>
            </span>
            <span aria-hidden="true" className="text-muted">
              {' ← '}
            </span>
            <span className="sr-only"> ועכשיו </span>
            <bdi className="font-bold">{text.after}</bdi>
          </span>
          <bdi
            dir="ltr"
            className={`rounded-full bg-lang-tint px-2 py-0.5 text-sm font-bold text-lang transition-opacity duration-200 ${hasMoved ? '' : 'opacity-0'}`}
          >
            {text.gain}
          </bdi>
        </p>
      </div>
      <div aria-hidden="true" className="relative mt-2 h-3 overflow-hidden rounded-full bg-line">
        <div
          data-delta-new
          className="absolute inset-y-0 start-0 rounded-full bg-lang transition-[width] duration-700 ease-out"
          style={{ width: `${(hasMoved ? toRatio01 : fromRatio01) * 100}%` }}
        />
        {/* What was there already stays quiet, and the new part stands out. */}
        <div
          data-delta-old
          className="absolute inset-y-0 start-0 bg-edge"
          style={{ width: `${fromRatio01 * 100}%` }}
        />
      </div>
      {note && <p className="mt-1.5 text-sm text-muted">{note}</p>}
    </li>
  )
}
