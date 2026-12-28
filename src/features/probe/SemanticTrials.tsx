import { useState } from 'react'
import { TargetText } from '../../components/TargetText'
import { ChoiceButton, PrimaryButton } from '../../components/buttons'
import { type SemanticTrial, needsMoreTrials } from '../../engine/probe'
import type { SemanticProbeItem } from '../../languages'
import { useLearner } from '../learner/LearnerContext'
import { useWordFlash } from '../shared/useWordFlash'
import { orderProbeItems } from './orderProbeItems'

/** Extra time to read the two labels when they change. */
const NEW_LABELS_MS = 2500

interface SemanticTrialsProps {
  /** Unusable answers are replaced beyond this number while words remain. */
  plannedCount: number
  onDone: (trials: SemanticTrial[]) => void
}

/** Quick judgements without feedback, timed from the moment the word appears. */
export function SemanticTrials({ plannedCount, onDone }: SemanticTrialsProps) {
  const { seed } = useLearner()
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
          מילה תופיע לרגע, ומתחתיה שתי אפשרויות. בחרו את המתאימה, מהר ככל שנוח לכם ובלי לתרגם.
        </p>
        <p className="text-muted">האפשרויות מתחלפות כל כמה מילים.</p>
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
        item={item}
        hasNewLabels={item.contrastId !== items[index - 1]?.contrastId}
        onAnswer={answer}
      />
    </section>
  )
}

function Trial({
  item,
  hasNewLabels,
  onAnswer,
}: {
  item: SemanticProbeItem
  hasNewLabels: boolean
  onAnswer: (trial: SemanticTrial) => void
}) {
  const { phase, shownAtRef } = useWordFlash(item.id, hasNewLabels ? NEW_LABELS_MS : undefined)

  return (
    <>
      <div className="flex min-h-32 flex-col items-center justify-center text-center">
        {phase === 'flash' ? (
          <TargetText as="p" className="text-4xl font-bold">
            {item.text}
          </TargetText>
        ) : (
          <span aria-hidden="true" className="h-0.5 w-12 rounded bg-line" />
        )}
      </div>
      <p className="min-h-6 text-center text-muted">
        {hasNewLabels && phase === 'ready' && 'אפשרויות חדשות:'}
      </p>
      <div className="mt-auto grid grid-cols-2 gap-3">
        {item.categories.map((category, i) => (
          <ChoiceButton
            key={category}
            disabled={phase === 'ready'}
            onClick={() =>
              onAnswer({ isCorrect: i === item.answer, rtMs: performance.now() - shownAtRef.current })
            }
          >
            {category}
          </ChoiceButton>
        ))}
      </div>
    </>
  )
}
