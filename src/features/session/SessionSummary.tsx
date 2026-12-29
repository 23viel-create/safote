import { useActivePack } from '../../components/ActivePackContext'
import { ScaffoldedText } from '../../components/ScaffoldedText'
import { PrimaryButton } from '../../components/buttons'
import { type ProgressionSnapshot, stagePosition } from '../../engine/levels'
import type { LexicalUnit, SentencePatternProgress } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { RawValue } from '../progress/RawValue'
import { percentPair } from '../progress/format'
import { usePreferences } from '../settings/PreferencesContext'
import { summarizeSession } from './summarizeSession'

interface SessionSummaryProps {
  /** How things stood when the session began. */
  start: {
    snapshot: ProgressionSnapshot
    units: readonly LexicalUnit[]
    patterns: readonly SentencePatternProgress[]
  }
  closeLabel: string
  onClose: () => void
}

/** What this session moved: the way to the next stage, track levels, and what was practiced. */
export function SessionSummary({ start, closeLabel, onClose }: SessionSummaryProps) {
  const { units, patterns, seed } = useLearner()
  const { tracks } = useActivePack()
  const { snapshot } = useCoach()
  const { advancedMetricsMode } = usePreferences()
  const { strengthened, introduced, practicedPatternIds } = summarizeSession(start, {
    units,
    patterns,
  })
  const practicedPatterns = seed.patterns.filter(({ id }) => practicedPatternIds.includes(id))

  const before = stagePosition(start.snapshot)
  const after = stagePosition(snapshot)
  const isNewStage = snapshot.currentStage > start.snapshot.currentStage
  const raisedTracks = snapshot.tracks.flatMap(({ id, currentLevel }) => {
    const from = start.snapshot.tracks.find((track) => track.id === id)!.currentLevel
    const { titleL1 } = tracks.find((track) => track.id === id)!
    return currentLevel > from ? { id, titleL1, from, to: currentLevel } : []
  })
  // The bar shows the way to the next stage; a new stage starts a new bar.
  const beforeShare = isNewStage ? 0 : start.snapshot.progressToNext
  const afterShare = Math.max(beforeShare, snapshot.progressToNext)
  const [beforeText, afterText] = percentPair(beforeShare, afterShare)

  return (
    <section className="flex flex-1 flex-col gap-4 pt-4">
      <div className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-xl font-bold">
          {isNewStage
            ? `הגעתם לשלב ${snapshot.currentStage}`
            : snapshot.nextStage === null
              ? 'אתם בשלב האחרון'
              : `בדרך לשלב ${snapshot.nextStage}`}
        </h2>
        {snapshot.nextStage !== null && (
          <>
            <p className="mt-2 flex items-baseline gap-2 text-2xl font-semibold tabular-nums">
              {!isNewStage && beforeText !== afterText && (
                <>
                  <span className="text-lg font-normal text-muted">{beforeText}</span>
                  <span aria-hidden="true" className="text-lg font-normal text-muted">
                    ←
                  </span>
                  <span className="sr-only">ועכשיו</span>
                </>
              )}
              <span>{afterText}</span>
              {isNewStage && (
                <span className="text-base font-normal text-muted">
                  מהדרך לשלב {snapshot.nextStage}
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
        {before === after && snapshot.nextStage !== null && (
          <p className="mt-2 text-sm text-muted">
            הדרך לשלב הבא מתקדמת במסלולים שעדיין לא הגיעו ליעד. גם תרגול במסלול אחר נשמר ונספר.
          </p>
        )}
        {advancedMetricsMode && (
          <RawValue>{`Δ ${before.toFixed(3)} → ${after.toFixed(3)}`}</RawValue>
        )}
      </div>

      {raisedTracks.length > 0 && (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface px-5">
          {raisedTracks.map(({ id, titleL1, from, to }) => (
            <li key={id} className="flex items-baseline justify-between gap-3 py-3">
              <span>{titleL1}</span>
              <span className="font-semibold text-success tabular-nums">
                רמה {from}
                <span aria-hidden="true"> ← </span>
                <span className="sr-only"> ועכשיו </span>
                {to}
              </span>
            </li>
          ))}
        </ul>
      )}

      <dl className="divide-y divide-line rounded-2xl border border-line bg-surface px-5">
        <Row label="מילים שהתחזקו" count={strengthened.length} />
        <Row label="מילים חדשות שהכרתם" count={introduced.length} />
        <Row label="תבניות משפט שתרגלתם" count={practicedPatterns.length} />
      </dl>
      {practicedPatterns.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {practicedPatterns.map(({ id, frame }) => (
            <li key={id} className="rounded-xl bg-tint px-4 py-2">
              <ScaffoldedText text={frame.replace(/[[\]]/g, '')} className="font-reading" />
            </li>
          ))}
        </ul>
      )}
      <PrimaryButton className="mt-auto" onClick={onClose}>
        {closeLabel}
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
