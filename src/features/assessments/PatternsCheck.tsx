import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { packLabels } from '../../components/packLabels'
import { PrimaryButton } from '../../components/buttons'
import { selectJumpDrills } from '../../engine/assessments'
import { useLearner } from '../learner/LearnerContext'
import { ChunkSlotExercise } from '../patterns/ChunkSlotExercise'
import type { CheckScore } from './LettersCheck'

const ITEMS = 8

/** Sentences built from chunks without help. Nothing is recorded as a review. */
export function PatternsCheck({
  nextStage,
  onDone,
}: {
  nextStage: number
  onDone: (score: CheckScore) => void
}) {
  const { seed } = useLearner()
  const labels = packLabels(useActivePack())
  const [drills] = useState(() => selectJumpDrills(seed.patterns, nextStage, ITEMS, Math.random))
  const [hasStarted, setHasStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [correct, setCorrect] = useState(0)
  const drill = drills[index]

  if (!hasStarted) {
    return (
      <section className="flex flex-1 flex-col gap-4">
        <h2 className="text-xl font-bold">בניית משפטים</h2>
        <p>{labels.patternsCheck} {drills.length} משפטים קצרים.</p>
        <p className="text-muted">אפשר להוציא צירוף ולשנות עד שממשיכים הלאה.</p>
        <PrimaryButton className="mt-auto" onClick={() => setHasStarted(true)}>
          להתחיל
        </PrimaryButton>
      </section>
    )
  }

  if (!drill) return null

  return (
    <>
      <p className="mb-4 text-sm text-muted">
        {index + 1} מתוך {drills.length}
      </p>
      <ChunkSlotExercise
        key={drill.id}
        drill={drill}
        isCheck
        onAnswer={({ isCorrect }) => {
          const next = correct + (isCorrect ? 1 : 0)
          setCorrect(next)
          if (index + 1 < drills.length) setIndex(index + 1)
          else onDone({ correct: next, total: drills.length })
        }}
      />
    </>
  )
}
