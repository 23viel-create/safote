import { type ReactNode, useState } from 'react'
import { MixedText } from '../../components/MixedText'
import { useActivePack } from '../../components/ActivePackContext'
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
  renderActions: (next: FoundationCard | null) => ReactNode
}

type Phase =
  | { name: 'card' | 'drill' }
  | { name: 'result'; result: FoundationDrillResult; levelBefore: number }

/** One foundation card: read it, practice it, or pass it. Give it a `key` per card. */
export function FoundationLesson({
  card,
  onNext,
  onExit,
  onDrilled,
  renderActions,
}: FoundationLessonProps) {
  const { seed, foundations, updateFoundation } = useLearner()
  const { snapshot } = useCoach()
  const [phase, setPhase] = useState<Phase>({ name: 'card' })
  const { currentLevel } = snapshot.tracks.find(({ id }) => id === card.trackId)!
  const next = selectNextFoundation(seed.foundations, foundations, card.trackId, card.id)

  useScrollToTop(phase.name)

  const finishDrill = (result: FoundationDrillResult) => {
    // Without a single playable recording there is nothing to record.
    if (result.answered === 0) return setPhase({ name: 'card' })
    updateFoundation(card.id, (current) =>
      recordFoundationDrillResult(current, result.correct / result.answered, new Date()),
    )
    onDrilled(card.id)
    setPhase({ name: 'result', result, levelBefore: currentLevel })
  }

  if (phase.name === 'drill') return <FoundationDrill card={card} onFinish={finishDrill} />

  if (phase.name === 'result') {
    return (
      <DrillResult
        card={card}
        result={phase.result}
        levelBefore={phase.levelBefore}
        onRepeat={() => setPhase({ name: 'drill' })}
      >
        {renderActions(next)}
      </DrillResult>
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
        <PrimaryButton className="w-full" onClick={() => setPhase({ name: 'drill' })}>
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
  levelBefore: number
  onRepeat: () => void
  children: ReactNode
}

/** How the drill went, and what it did to the track. */
function DrillResult({ card, result, levelBefore, onRepeat, children }: DrillResultProps) {
  const { tracks } = useActivePack()
  const { foundations } = useLearner()
  const { snapshot } = useCoach()
  const { currentLevel, bankedLevels } = snapshot.tracks.find(({ id }) => id === card.trackId)!
  const { titleL1 } = tracks.find(({ id }) => id === card.trackId)!
  const isDone = isFoundationDone(foundations.find(({ id }) => id === card.id))
  const hasMoved = currentLevel > levelBefore

  return (
    <section className="flex flex-1 flex-col gap-4 pt-4">
      <div className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-xl font-bold">
          {isDone ? 'הנושא הזה אצלכם' : 'עוד סיבוב קצר יסגור את זה'}
        </h2>
        <p className="mt-1 text-muted">
          <MixedText>{card.titleL1}</MixedText>
        </p>
        <p className="mt-3 tabular-nums">
          {result.correct} מתוך {result.answered} תשובות נכונות
        </p>
        <p className="mt-3 border-t border-line pt-3 tabular-nums">
          <span className="font-semibold">{titleL1}</span>
          {': '}
          {hasMoved ? (
            <span className="font-semibold text-success">
              רמה {levelBefore}
              <span aria-hidden="true"> ← </span>
              <span className="sr-only"> ועכשיו </span>
              {currentLevel}
            </span>
          ) : (
            <span>רמה {currentLevel}</span>
          )}
        </p>
        {!hasMoved && isDone && bankedLevels > 0 && (
          <p className="mt-1 text-sm text-muted">ההתקדמות נשמרה, ותיספר בשלב הבא.</p>
        )}
      </div>
      <div className="mt-auto flex flex-col gap-3">
        {!isDone && <PrimaryButton onClick={onRepeat}>עוד סיבוב</PrimaryButton>}
        {children}
      </div>
    </section>
  )
}
