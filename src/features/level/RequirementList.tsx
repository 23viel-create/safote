import type { LevelRequirement } from '../../engine/levels'
import { usePreferences } from '../settings/PreferencesContext'

/** Everything the next level takes, each with a bar. Advanced Mode adds the exact values. */
export function RequirementList({ requirements }: { requirements: readonly LevelRequirement[] }) {
  const { advancedMetricsMode } = usePreferences()
  return (
    <ul className="flex flex-col gap-4">
      {requirements.map((requirement) => {
        const { id, labelL1, currentDisplay, targetDisplay, ratio01, met } = requirement
        const isCount = id === 'words' || id === 'patterns'
        return (
          <li key={id}>
            <p className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">{labelL1}</span>
              <span className={`shrink-0 text-sm ${met ? 'text-success' : 'text-muted'}`}>
                {currentDisplay}
              </span>
            </p>
            {!isCount && <p className="text-sm text-muted">{targetDisplay}</p>}
            <div
              role="progressbar"
              aria-label={labelL1}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.floor(ratio01 * 100)}
              aria-valuetext={currentDisplay}
              className="mt-1.5 h-2 overflow-hidden rounded-full bg-line"
            >
              <div
                className="animate-fill h-full rounded-full bg-accent"
                style={{ width: `${ratio01 * 100}%` }}
              />
            </div>
            {advancedMetricsMode && <RawValue>{requirement.advancedDetail}</RawValue>}
          </li>
        )
      })}
    </ul>
  )
}

/** Technical figures, which always read from left to right. */
export function RawValue({ children }: { children: string }) {
  return (
    <p dir="ltr" lang="en" className="mt-1 text-start text-sm text-muted tabular-nums">
      {children}
    </p>
  )
}
