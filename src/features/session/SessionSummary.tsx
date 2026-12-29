import { TargetText } from '../../components/TargetText'
import { PrimaryButton } from '../../components/buttons'
import { type LevelSnapshot, levelPosition } from '../../engine/levels'
import type { LexicalUnit, SentencePatternProgress } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { RawValue } from '../level/RequirementList'
import { percentPair } from '../level/format'
import { usePreferences } from '../settings/PreferencesContext'
import { summarizeSession } from './summarizeSession'

interface SessionSummaryProps {
  /** How things stood when the session began. */
  start: {
    snapshot: LevelSnapshot
    units: readonly LexicalUnit[]
    patterns: readonly SentencePatternProgress[]
  }
  onClose: () => void
}

/** What this session moved: the place on the scale before and after, and what was practiced. */
export function SessionSummary({ start, onClose }: SessionSummaryProps) {
  const { units, patterns, seed, probes } = useLearner()
  const { snapshot } = useCoach()
  const { advancedMetricsMode } = usePreferences()
  const { strengthened, introduced, practicedPatternIds } = summarizeSession(start, {
    units,
    patterns,
  })
  const practicedPatterns = seed.patterns.filter(({ id }) => practicedPatternIds.includes(id))

  const before = levelPosition(start.snapshot)
  const after = levelPosition(snapshot)
  const isNewLevel = snapshot.currentLevel > start.snapshot.currentLevel
  // Within a level the bar shows the way to the next one; a new level starts a new bar.
  const beforeShare = isNewLevel ? 0 : start.snapshot.progressInLevel
  const afterShare = Math.max(beforeShare, snapshot.progressInLevel)
  const [beforeText, afterText] = percentPair(beforeShare, afterShare)

  return (
    <section className="flex flex-1 flex-col gap-4 pt-4">
      <div className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-xl font-bold">
          {isNewLevel
            ? `הגעתם לרמה ${snapshot.currentLevel}`
            : snapshot.nextLevel === null
              ? 'אתם ברמה הגבוהה בסולם'
              : `בדרך לרמה ${snapshot.nextLevel}`}
        </h2>
        {snapshot.nextLevel !== null && (
          <>
            <p className="mt-2 flex items-baseline gap-2 text-2xl font-semibold tabular-nums">
              {!isNewLevel && beforeText !== afterText && (
                <>
                  <span className="text-lg font-normal text-muted">{beforeText}</span>
                  <span aria-hidden="true" className="text-lg font-normal text-muted">
                    ←
                  </span>
                  <span className="sr-only">ועכשיו</span>
                </>
              )}
              <span>{afterText}</span>
              {isNewLevel && (
                <span className="text-base font-normal text-muted">
                  מהדרך לרמה {snapshot.nextLevel}
                </span>
              )}
            </p>
            {/* What was there already is lighter than what this session added. */}
            <div aria-hidden="true" className="relative mt-2 h-3 overflow-hidden rounded-full bg-line">
              <div
                className="animate-fill absolute inset-y-0 start-0 rounded-full bg-accent"
                style={{ width: `${afterShare * 100}%` }}
              />
              <div
                className="absolute inset-y-0 start-0 bg-edge"
                style={{ width: `${beforeShare * 100}%` }}
              />
            </div>
          </>
        )}
        {before === after && snapshot.nextLevel !== null && (
          <p className="mt-2 text-sm text-muted">
            {probes.length === 0
              ? 'המקום בסולם ייקבע בבדיקת הפתיחה. היא קצרה, ומחכה במסך הבית.'
              : 'הסולם זז כשמילים ותבניות נשלפות מיד, ובבדיקה השבועית. גם תרגול שלא מזיז אותו נשמר ונספר.'}
          </p>
        )}
        {advancedMetricsMode && (
          <RawValue>{`Δ ${before.toFixed(3)} → ${after.toFixed(3)}`}</RawValue>
        )}
      </div>

      <dl className="divide-y divide-line rounded-2xl border border-line bg-surface px-5">
        <Row label="מילים שהתחזקו" count={strengthened.length} />
        <Row label="מילים חדשות שהכרתם" count={introduced.length} />
        <Row label="תבניות משפט שתרגלתם" count={practicedPatterns.length} />
      </dl>
      {practicedPatterns.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {practicedPatterns.map(({ id, frame }) => (
            <li key={id} className="rounded-xl bg-tint px-4 py-2">
              <TargetText className="font-reading">{frame.replace(/[[\]]/g, '')}</TargetText>
            </li>
          ))}
        </ul>
      )}
      <PrimaryButton className="mt-auto" onClick={onClose}>
        למסך הבית
      </PrimaryButton>
    </section>
  )
}

function Row({ label, count }: { label: string; count: number }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-3">
      <dt>{label}</dt>
      <dd className="text-lg font-semibold tabular-nums">{count}</dd>
    </div>
  )
}
