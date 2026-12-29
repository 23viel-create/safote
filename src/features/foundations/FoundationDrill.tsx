import { useState } from 'react'
import type { FoundationCard } from '../../languages'
import { ChunkSlotExercise } from '../patterns/ChunkSlotExercise'
import { useReportProgress } from '../session/SessionProgress'
import { useScrollToTop } from '../shared/useScrollToTop'
import { SoundPickTask } from './SoundPickTask'

export interface FoundationDrillResult {
  correct: number
  /** Items that were answered; one whose recording would not play is left out. */
  answered: number
}

interface FoundationDrillProps {
  card: FoundationCard
  onFinish: (result: FoundationDrillResult) => void
}

/** Five or six items on the subject of one card. */
export function FoundationDrill({ card, onFinish }: FoundationDrillProps) {
  const [index, setIndex] = useState(0)
  const [result, setResult] = useState<FoundationDrillResult>({ correct: 0, answered: 0 })
  const item = card.drills[index]!

  useReportProgress(index / card.drills.length)
  useScrollToTop(index)

  const record = (isCorrect: boolean) =>
    setResult(({ correct, answered }) => ({
      correct: correct + (isCorrect ? 1 : 0),
      answered: answered + 1,
    }))
  const next = () =>
    index + 1 < card.drills.length ? setIndex(index + 1) : onFinish(result)

  return (
    <div key={item.id} className="animate-enter flex flex-1 flex-col gap-3">
      <p className="text-sm text-muted tabular-nums">
        {index + 1} מתוך {card.drills.length}
      </p>
      {item.type === 'sound_pick' ? (
        <SoundPickTask item={item} onAnswer={record} onDone={next} />
      ) : (
        <ChunkSlotExercise
          drill={item}
          source={item.source}
          onAnswer={({ isCorrect }) => record(isCorrect)}
          onDone={next}
        />
      )}
    </div>
  )
}
