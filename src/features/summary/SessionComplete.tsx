import { type ReactNode, useEffect } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { packLabels } from '../../components/packLabels'
import { Icon } from '../../components/icons'
import { stagePosition } from '../../engine/levels'
import { type ProgressDelta, type ProgressMark, computeProgressDeltas } from '../../engine/progressDelta'
import type { LanguagePack, SentencePatternProgress } from '../../engine/types'
import { feedbackService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { RawValue } from '../progress/RawValue'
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
  /** What was practiced, where it is neither words nor patterns. */
  practicedL1?: string
  /** Details of the exercise, below the bars. */
  children?: ReactNode
  /** The ways on, the main one first. */
  actions: ReactNode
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

  useEffect(() => {
    if (isEarned) feedbackService.celebrate()
  }, [isEarned])

  return (
    <section data-session-complete className="flex flex-1 flex-col gap-6 pt-2">
      {isEarned && <Fireworks />}
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-lang-tint text-lang">
          <Icon name="check" className="size-8" />
        </span>
        <h2 className="text-2xl font-bold">
          {isNewStage
            ? `הגעתם לשלב ${snapshot.currentStage}!`
            : isEarned
              ? 'סיימתם את התרגול'
              : 'אפשר לחזור לזה בכל זמן'}
        </h2>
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
      <div className="mt-auto flex flex-col gap-3">{actions}</div>
    </section>
  )
}
