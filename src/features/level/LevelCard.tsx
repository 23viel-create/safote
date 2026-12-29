import { useActivePack } from '../../components/ActivePackContext'
import type { LevelSnapshot } from '../../engine/levels'
import { useLearner } from '../learner/LearnerContext'
import { usePreferences } from '../settings/PreferencesContext'
import { LevelScale } from './LevelScale'
import { RawValue } from './RequirementList'
import { paceLine, wholePercent } from './format'

const MAX_PILLS = 3

/** Where the learner stands in the active language: level, way to the next one, and pace. */
export function LevelCard({
  snapshot,
  onOpenDetails,
}: {
  snapshot: LevelSnapshot
  /** Shows a link to the details. */
  onOpenDetails?: () => void
}) {
  const { levelScale } = useActivePack()
  const { sessionLogs } = useLearner()
  const { advancedMetricsMode } = usePreferences()
  const { currentLevel, nextLevel, progressInLevel, requirements } = snapshot
  const { titleL1, summaryL1 } = levelScale[currentLevel]!

  return (
    <section
      aria-labelledby="level-heading"
      className="rounded-2xl border border-line bg-surface p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">רמה {currentLevel} מתוך 5</p>
          <h2 id="level-heading" className="text-xl leading-tight font-bold">
            {titleL1}
          </h2>
        </div>
        {onOpenDetails && (
          <button
            type="button"
            aria-label="לפרטים על ההתקדמות שלי"
            onClick={onOpenDetails}
            className="touch-target focus-ring -my-2 -me-2 shrink-0 rounded-xl px-2 text-sm text-accent"
          >
            לפרטים
          </button>
        )}
      </div>
      {!onOpenDetails && <p className="mt-1 text-muted">{summaryL1}</p>}

      <div className="mt-3">
        <LevelScale snapshot={snapshot} />
      </div>
      {nextLevel !== null && (
        <p className="mt-1.5 text-sm">
          <span className="font-semibold tabular-nums">{wholePercent(progressInLevel)}</span> לרמה{' '}
          {nextLevel}: {levelScale[nextLevel]!.titleL1}
        </p>
      )}
      <p className="mt-1 text-sm text-muted">{paceLine(snapshot, sessionLogs.length)}</p>

      {onOpenDetails && (
        <ul className={`mt-3 flex gap-1.5 ${advancedMetricsMode ? 'flex-col' : 'flex-wrap'}`}>
          {(advancedMetricsMode ? requirements : requirements.slice(0, MAX_PILLS)).map(
            ({ id, labelL1, currentDisplay, advancedDetail }) => (
              <li key={id} className="rounded-xl bg-tint px-2.5 py-1 text-sm">
                {labelL1}: <span className="font-semibold">{currentDisplay}</span>
                {advancedMetricsMode && <RawValue>{advancedDetail}</RawValue>}
              </li>
            ),
          )}
        </ul>
      )}
    </section>
  )
}
