import { type ReactNode, useState } from 'react'
import { MixedText } from '../../components/MixedText'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import {
  isFoundationDone,
  markFoundationSkippedKnown,
  recordFoundationDrillResult,
  selectNextFoundation,
} from '../../engine/foundations'
import type { FoundationCard } from '../../languages'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { SessionComplete, type StartingPoint } from '../summary/SessionComplete'
import { useScrollToTop } from '../shared/useScrollToTop'
import { FoundationDrill, type FoundationDrillResult } from './FoundationDrill'
import { FoundationReference } from './FoundationReference'

interface FoundationLessonProps {
  card: FoundationCard
  /** Moves to another card of the track; `null` when none is left open. */
  onNext: (cardId: string | null) => void
  onExit: () => void
  /** A micro-drill was completed and saved. */
  onDrilled: (cardId: string) => void
  /** The way on after a drill. It receives the next open card of the track. */
  /** `isDone` is false while another round is the better way on. */
  renderActions: (next: FoundationCard | null, isDone: boolean) => ReactNode
  /** Part of a session, which celebrates only once, at its own end. */
  isInSession?: boolean
  /** The micro-drill has begun, or is over. */
  onDrilling?: (isDrilling: boolean) => void
}

type Phase =
  | { name: 'card' }
  | { name: 'drill'; start: StartingPoint; itemIds?: readonly string[] }
  | { name: 'result'; result: FoundationDrillResult; start: StartingPoint }

/** One foundation card: read it, practice it, or pass it. Give it a `key` per card. */
export function FoundationLesson({
  card,
  onNext,
  onExit,
  onDrilled,
  renderActions,
  isInSession = false,
  onDrilling,
}: FoundationLessonProps) {
  const { seed, foundations, units, patterns, updateFoundation } = useLearner()
  const { snapshot } = useCoach()
  const [phase, setPhase] = useState<Phase>({ name: 'card' })
  const next = selectNextFoundation(seed.foundations, foundations, card.trackId, card.id)

  useScrollToTop(phase.name)

  /** @param itemIds Only these, after they went wrong. */
  const startDrill = (itemIds?: readonly string[]) => {
    setPhase({ name: 'drill', start: { snapshot, units, patterns }, itemIds })
    onDrilling?.(true)
  }

  const finishDrill = (
    result: FoundationDrillResult,
    start: StartingPoint,
    isRepeated: boolean,
  ) => {
    onDrilling?.(false)
    // Without a single playable recording there is nothing to record.
    if (result.answered === 0) return setPhase({ name: 'card' })
    // The share of right answers among a few chosen items says nothing about the whole card.
    if (!isRepeated) {
      updateFoundation(card.id, (current) =>
        recordFoundationDrillResult(current, result.correct / result.answered, new Date()),
      )
      onDrilled(card.id)
    }
    setPhase({ name: 'result', result, start })
  }

  if (phase.name === 'drill') {
    const { start, itemIds } = phase
    return (
      <FoundationDrill
        card={card}
        itemIds={itemIds}
        onFinish={(result) => finishDrill(result, start, itemIds !== undefined)}
      />
    )
  }

  if (phase.name === 'result') {
    return (
      <DrillResult
        card={card}
        result={phase.result}
        start={phase.start}
        isInSession={isInSession}
        onRepeat={startDrill}
        renderActions={(isDone) => renderActions(next, isDone)}
      />
    )
  }

  const skip = () => {
    updateFoundation(card.id, (current) => markFoundationSkippedKnown(current, new Date()))
    onNext(next?.id ?? null)
  }

  return (
    <>
      <h2 className="mb-1 text-2xl leading-snug font-bold">
        <MixedText>{card.titleL1}</MixedText>
      </h2>
      <FoundationReference card={card} />
      <div className="sticky bottom-0 -mx-5 mt-auto -mb-5 border-t border-line bg-canvas px-5 pt-3 pb-3">
        <PrimaryButton className="w-full" onClick={() => startDrill()}>
          תרגל את הנושא הזה עכשיו
        </PrimaryButton>
        <div className="mt-2 flex gap-2">
          <SecondaryButton className="flex-1 px-2!" onClick={skip}>
            כבר מכיר — עבור להבא
          </SecondaryButton>
          <SecondaryButton className="px-4!" onClick={onExit}>
            יציאה
          </SecondaryButton>
        </div>
      </div>
    </>
  )
}

interface DrillResultProps {
  card: FoundationCard
  result: FoundationDrillResult
  start: StartingPoint
  isInSession: boolean
  /** Everything again, or only the given items. */
  onRepeat: (itemIds?: readonly string[]) => void
  /** `isMain` when the way on is the better choice now. */
  renderActions: (isMain: boolean) => ReactNode
}

/** How the drill went, and what it did to the track. */
function DrillResult({ card, result, start, isInSession, onRepeat, renderActions }: DrillResultProps) {
  const { foundations } = useLearner()
  const isDone = isFoundationDone(foundations.find(({ id }) => id === card.id))
  const outcome = `${result.correct} מתוך ${result.answered} תשובות נכונות`
  const verdict = isDone ? 'הנושא הזה אצלכם' : 'עוד סיבוב קצר יסגור את זה'
  const actions = (isRetryFirst: boolean) => (
    <>
      {!isDone && !isRetryFirst && <PrimaryButton onClick={() => onRepeat()}>עוד סיבוב</PrimaryButton>}
      {renderActions(isDone && !isRetryFirst)}
    </>
  )

  if (!isInSession) {
    return (
      <SessionComplete
        start={start}
        practicedL1={verdict}
        results={{
          answered: result.answered,
          correct: result.correct,
          isVerified: false,
          missed: result.missedIds,
        }}
        onRetry={() => onRepeat(result.missedIds.length > 0 ? result.missedIds : undefined)}
        actions={actions}
      />
    )
  }
  return (
    <section className="flex flex-1 flex-col gap-4 pt-4">
      <div className="card rounded-2xl p-5">
        <h2 className="text-xl font-bold">{verdict}</h2>
        <p className="mt-1 text-muted">
          <MixedText>{card.titleL1}</MixedText>
        </p>
        <p className="mt-3 tabular-nums">{outcome}</p>
      </div>
      <div className="mt-auto flex flex-col gap-3">{actions(false)}</div>
    </section>
  )
}
