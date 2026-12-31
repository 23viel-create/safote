import { useState } from 'react'
import type { FoundationCard } from '../../languages'
import { ChunkSlotExercise } from '../patterns/ChunkSlotExercise'
import { useReportProgress } from '../session/SessionProgress'
import { useSessionResults } from '../session/SessionResults'
import { useScrollToTop } from '../shared/useScrollToTop'
import { SoundPickTask } from './SoundPickTask'

export interface FoundationDrillResult {
  correct: number
  /** Items that were answered; one whose recording would not play is left out. */
  answered: number
  /** Items that went wrong. */
  missedIds: readonly string[]
}

interface FoundationDrillProps {
  card: FoundationCard
  /** Only these items, asked again after they went wrong. */
  itemIds?: readonly string[]
  onFinish: (result: FoundationDrillResult) => void
}

/** Five or six items on the subject of one card. */
export function FoundationDrill({ card, itemIds, onFinish }: FoundationDrillProps) {
  const [index, setIndex] = useState(0)
  const [result, setResult] = useState<FoundationDrillResult>({
    correct: 0,
    answered: 0,
    missedIds: [],
  })
  const { record: recordResult } = useSessionResults()
  const items = itemIds ? card.drills.filter(({ id }) => itemIds.includes(id)) : card.drills
  const item = items[index]!

  useReportProgress(index / items.length)
  useScrollToTop(index)

  const record = (isCorrect: boolean) => {
    recordResult(isCorrect, { kind: 'foundation', cardId: card.id, itemId: item.id })
    setResult(({ correct, answered, missedIds }) => ({
      correct: correct + (isCorrect ? 1 : 0),
      answered: answered + 1,
      missedIds: isCorrect ? missedIds : [...missedIds, item.id],
    }))
  }
  const next = () =>
    index + 1 < items.length ? setIndex(index + 1) : onFinish(result)

  return (
    <div key={item.id} className="animate-enter flex flex-1 flex-col gap-3">
      <p className="text-sm text-muted tabular-nums">
        {index + 1} מתוך {items.length}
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
