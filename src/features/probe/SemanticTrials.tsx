import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { packLabels } from '../../components/packLabels'
import { ChoiceButton, PrimaryButton, SecondaryButton } from '../../components/buttons'
import { heardRtMs } from '../../engine/drills'
import { type SemanticTrial, needsMoreTrials } from '../../engine/probe'
import type { SemanticProbeItem } from '../../languages'
import { feedbackService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { useSpokenWord } from '../shared/useSpokenWord'
import { useWordFlash } from '../shared/useWordFlash'
import { WordStage } from '../warmup/WordStage'
import { orderProbeItems } from './orderProbeItems'

/** Extra time to read the two labels when they change. */
const NEW_LABELS_MS = 2500

interface SemanticTrialsProps {
  /** Unusable answers are replaced beyond this number while words remain. */
  plannedCount: number
  /** Words are heard, for learners who are not expected to read yet. */
  isHeard?: boolean
  onDone: (trials: SemanticTrial[]) => void
}

/** Quick judgements without feedback, timed from the moment the word appears or was said. */
export function SemanticTrials({ plannedCount, isHeard = false, onDone }: SemanticTrialsProps) {
  const { seed } = useLearner()
  const labels = packLabels(useActivePack())
  const [items] = useState(() => orderProbeItems(seed.semanticProbeItems))
  const [trials, setTrials] = useState<SemanticTrial[]>([])
  const [hasStarted, setHasStarted] = useState(false)
  const index = trials.length
  const item = items[index]

  if (!hasStarted) {
    return (
      <section className="flex flex-1 flex-col gap-4">
        <h2 className="text-xl font-bold">החלטות מהירות</h2>
        <p>
          {isHeard ? 'תשמעו מילה, ומתחתיה' : 'מילה תופיע לרגע, ומתחתיה'} שתי אפשרויות.{' '}
          {labels.quickDecisions}
        </p>
        {new Set(items.map(({ contrastId }) => contrastId)).size > 1 && (
          <p className="text-muted">האפשרויות מתחלפות כל כמה מילים.</p>
        )}
        <PrimaryButton className="mt-auto" onClick={() => setHasStarted(true)}>
          להתחיל
        </PrimaryButton>
      </section>
    )
  }

  if (!item) return null

  const answer = (trial: SemanticTrial) => {
    const next = [...trials, trial]
    if (next.length < items.length && needsMoreTrials(next, plannedCount)) setTrials(next)
    else onDone(next)
  }

  return (
    <section className="flex flex-1 flex-col gap-6">
      <p className="text-sm text-muted">
        {index + 1} מתוך {Math.max(plannedCount, index + 1)}
      </p>
      <Trial
        key={item.id}
        isHeard={isHeard && item.audioUrl !== undefined}
        item={item}
        hasNewLabels={item.contrastId !== items[index - 1]?.contrastId}
        onAnswer={answer}
      />
    </section>
  )
}

/** A short breath between two spoken words. */
const NEXT_WORD_MS = 500

function Trial({
  item,
  isHeard,
  hasNewLabels,
  onAnswer,
}: {
  item: SemanticProbeItem
  isHeard: boolean
  hasNewLabels: boolean
  onAnswer: (trial: SemanticTrial) => void
}) {
  const { phase, shownAtRef } = useWordFlash(
    item.id,
    hasNewLabels ? NEW_LABELS_MS : undefined,
    isHeard,
  )
  const { playWord, spokenAtRef, hasHeard, hasFailed, isPlaying } = useSpokenWord(
    isHeard ? item.audioUrl! : null,
    hasNewLabels ? NEW_LABELS_MS : NEXT_WORD_MS,
  )
  const canAnswer = isHeard ? hasHeard : phase !== 'ready'

  return (
    <>
      <div className="flex flex-1 flex-col justify-center">
        <WordStage word={item.text} isVisible={phase === 'flash'} isPlaying={isHeard ? isPlaying : undefined} />
      </div>
      <p className="min-h-6 text-center text-muted">
        {hasNewLabels && !canAnswer && !hasFailed && 'אפשרויות חדשות:'}
      </p>
      {hasFailed && !hasHeard && (
        <SecondaryButton onClick={playWord}>להשמיע</SecondaryButton>
      )}
      <div className="grid grid-cols-2 gap-3">
        {item.categories.map((category, i) => (
          <ChoiceButton
            key={category}
            disabled={!canAnswer}
            onChoose={() => {
              const pressedAtMs = performance.now()
              onAnswer({
                isCorrect: i === item.answer,
                rtMs: isHeard
                  ? heardRtMs(pressedAtMs, spokenAtRef.current)
                  : pressedAtMs - shownAtRef.current,
              })
              // The same tap for every answer: a check gives no hint of what was right.
              feedbackService.tap()
            }}
          >
            {category}
          </ChoiceButton>
        ))}
      </div>
    </>
  )
}
