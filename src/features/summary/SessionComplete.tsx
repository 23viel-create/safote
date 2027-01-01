import { type ReactNode, useEffect } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { packLabels } from '../../components/packLabels'
import { MascotMonkey } from '../../components/MascotMonkey'
import { PrimaryButton } from '../../components/buttons'
import { endingOf } from '../../engine/mascotReactions'
import { stagePosition } from '../../engine/levels'
import { type ProgressDelta, type ProgressMark, computeProgressDeltas } from '../../engine/progressDelta'
import type { LanguagePack, SentencePatternProgress } from '../../engine/types'
import { feedbackService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { RawValue } from '../progress/RawValue'
import { NO_RESULTS, type SessionResults } from '../session/SessionResults'
import { useReaction } from '../shared/reactions'
import { usePreferences } from '../settings/PreferencesContext'
import { DeltaBar } from './DeltaBar'
import { Fireworks } from './Fireworks'
import { deltaText, gainsText } from './deltaText'
import { summarizeSession } from './summarizeSession'

/** How things stood when an exercise began. */
export interface StartingPoint extends ProgressMark {
  patterns: readonly SentencePatternProgress[]
}

interface SessionCompleteProps {
  start: StartingPoint
  /** Something was completed, not only skipped. Only then is there anything to celebrate. */
  isEarned?: boolean
  /** The answers that were given, if there were any. */
  results?: Omit<SessionResults, 'missed'> & { missed: readonly unknown[] }
  /** Asks what went wrong once more, or everything if nothing did. */
  onRetry: () => void
  /** What was practiced, where it is neither words nor patterns. */
  practicedL1?: string
  /** Details of the exercise, below the bars. */
  children?: ReactNode
  /** The ways on, the main one first. After an exercise that went badly and moved nothing, trying again leads. */
  actions: (isRetryFirst: boolean) => ReactNode
}

const titleOf = (delta: ProgressDelta, { tracks }: LanguagePack): string => {
  switch (delta.kind) {
    case 'new_stage':
      return 'השלב שלכם'
    case 'stage_progress':
      return `בדרך לשלב ${delta.nextStage}`
    case 'track':
      return tracks.find(({ id }) => id === delta.trackId)!.titleL1
    case 'automated_words':
      return 'מילים שנשלפות מיד'
  }
}

/** The end of every exercise: what it moved, measured against how things stood at its start. */
export function SessionComplete({
  start,
  isEarned = true,
  results = NO_RESULTS,
  onRetry,
  practicedL1,
  children,
  actions,
}: SessionCompleteProps) {
  const pack = useActivePack()
  const { units, patterns } = useLearner()
  const { snapshot } = useCoach()
  const { advancedMetricsMode } = usePreferences()
  const rises = computeProgressDeltas(pack, start, { snapshot, units }).flatMap((delta) => {
    const text = deltaText(delta)
    return text ? { delta, text } : []
  })
  const practiced = summarizeSession(start, { units, patterns })
  const { strengthened } = practiced
  const gains = [...(practicedL1 ? [practicedL1] : []), ...gainsText(practiced, packLabels(pack))]
  const isNewStage = snapshot.currentStage > start.snapshot.currentStage

  const { answered, correct, isVerified, missed } = results
  const hasProgress = rises.length > 0
  const { mood, hasFireworks } = endingOf({ hasProgress, isEarned, answered, correct, isVerified })
  const reaction = useReaction(mood, !hasProgress)
  const isRetryFirst = mood === 'sad_encourage'

  useEffect(() => {
    if (hasProgress && isEarned) feedbackService.celebrate()
  }, [hasProgress, isEarned])

  return (
    <section data-session-complete className="flex flex-1 flex-col gap-6 pt-2">
      {hasFireworks && <Fireworks />}
      <div className="flex flex-col items-center gap-2 text-center">
        <MascotMonkey mood={mood} variant={reaction.variant} className="size-32" />
        {answered > 0 && (
          <p data-outcome className="text-lg font-semibold tabular-nums">
            {correct} מתוך {answered} נכונים
          </p>
        )}
        <h2 className="text-2xl font-bold">
          {isNewStage
            ? `הגעתם לשלב ${snapshot.currentStage}!`
            : !isEarned
              ? 'אפשר לחזור לזה בכל זמן'
              : hasProgress
                ? 'התקדמת!'
                : isRetryFirst
                  ? 'הפעם לא נרשמה התקדמות — ממשיכים לנסות'
                  : answered > 0
                    ? 'הזיכרון התחזק'
                    : 'התרגול נשמר'}
        </h2>
        {reaction.line && <p>{reaction.line}</p>}
        {gains.length > 0 && <p className="text-muted">{gains.join(' · ')}</p>}
      </div>

      {rises.length > 0 ? (
        <div className="card rounded-3xl p-5">
          <p className="text-sm font-semibold text-muted">איפה היית ← לאן הגעת</p>
          <ul className="mt-4 flex flex-col gap-5">
            {rises.map(({ delta, text }) => (
              <DeltaBar
                key={delta.kind === 'track' ? delta.trackId : delta.kind}
                title={titleOf(delta, pack)}
                text={text}
                fromRatio01={delta.fromRatio01}
                toRatio01={delta.toRatio01}
                note={
                  delta.kind === 'track' && delta.isBanked
                    ? 'נשמר לכם, וייספר עם עליית השלב.'
                    : undefined
                }
              />
            ))}
          </ul>
        </div>
      ) : (
        isEarned && (
          <p data-reinforced className="card rounded-3xl p-5 leading-relaxed">
            {strengthened.length > 0
              ? 'מה שעניתם עליו נכון התחזק בזיכרון. הפעם אף רמה לא עלתה, והרמות עולות כשהחזרות מצטברות.'
              : 'התרגול נשמר. הפעם אף רמה לא עלתה, והרמות עולות כשהתרגולים מצטברים.'}
          </p>
        )
      )}
      {advancedMetricsMode && (
        <RawValue>
          {`Δ ${stagePosition(start.snapshot).toFixed(3)} → ${stagePosition(snapshot).toFixed(3)}`}
        </RawValue>
      )}
      {children}
      <div className="mt-auto flex flex-col gap-3">
        {isRetryFirst && (
          <PrimaryButton data-retry onClick={onRetry}>
            {missed.length > 0 ? 'תרגל שוב את מה שטעית בו' : 'לתרגל שוב'}
          </PrimaryButton>
        )}
        {actions(isRetryFirst)}
      </div>
    </section>
  )
}
