import { useState } from 'react'
import { useScaffold } from '../../components/ScaffoldContext'
import { rateResponse } from '../../engine/drills'
import { applyPatternReview } from '../../engine/patterns'
import type { ChunkSlotDrill } from '../../languages'
import { useRefresher } from '../foundations/RefresherContext'
import { useLearner } from '../learner/LearnerContext'
import { useSessionResults } from '../session/SessionResults'
import { usePatternMode } from './usePatternMode'
import { type ChunkSlotAnswer, ChunkSlotExercise } from './ChunkSlotExercise'

/** Reading a cue and placing the chunks; slower answers rate as "hard". */
const SLOW_BASE_MS = 8000
/** Extra time for typing, per letter. */
const SLOW_PER_LETTER_MS = 500

interface ChunkSlotTaskProps {
  patternId: string
  drill: ChunkSlotDrill
  /** Typing instead of tiles. The choice holds for the whole block. */
  isTyping: boolean
  onToggleTyping: () => void
  onDone: () => void
}

/** One answer is one review of the pattern. */
export function ChunkSlotTask({
  patternId,
  isTyping,
  onToggleTyping,
  ...exercise
}: ChunkSlotTaskProps) {
  const currentMode = usePatternMode(patternId)
  // Fixed for the item, because the answer itself may bring in the script.
  const [scaffoldMode] = useState(currentMode)
  const isScaffoldOpen = useScaffold().isOpen
  const { updatePattern } = useLearner()
  const { noteMiss } = useRefresher()
  const { record } = useSessionResults()

  const review = ({ isCorrect, rtMs, letterCount }: ChunkSlotAnswer) => {
    const rating = rateResponse({
      isCorrect,
      rtMs,
      slowFromMs: SLOW_BASE_MS + (isTyping ? SLOW_PER_LETTER_MS * letterCount : 0),
      neededRepeat: false,
    })
    updatePattern(patternId, (current) =>
      applyPatternReview(current, rating, { now: new Date(), isCorrect }),
    )
    record(isCorrect)
    if (!isCorrect) noteMiss({ kind: 'pattern', patternId })
  }

  return (
    <ChunkSlotExercise
      {...exercise}
      scaffoldMode={scaffoldMode}
      isTyping={isTyping}
      // Typing takes a script that is already read with ease.
      onToggleTyping={isScaffoldOpen ? undefined : onToggleTyping}
      onAnswer={review}
    />
  )
}
