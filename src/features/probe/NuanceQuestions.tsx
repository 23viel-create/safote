import { useState } from 'react'
import { MixedText } from '../../components/MixedText'
import { ChoiceButton } from '../../components/buttons'
import type { MeaningChoiceCheck } from '../../engine/types'
import { feedbackService } from '../../platform'

/** Fine points of a text that was just read, from memory and without feedback. */
export function NuanceQuestions({
  questions,
  onDone,
}: {
  questions: readonly MeaningChoiceCheck[]
  /** The share that was right. */
  onDone: (ratio: number) => void
}) {
  const [results, setResults] = useState<readonly boolean[]>([])
  const question = questions[results.length]
  if (!question) return null
  return (
    <section data-nuance-check className="flex flex-1 flex-col gap-4">
      <p className="text-sm text-muted">
        {results.length + 1} מתוך {questions.length}
      </p>
      <h2 className="text-xl leading-snug font-bold">
        <MixedText isPlain>{question.prompt}</MixedText>
      </h2>
      <div className="flex flex-1 flex-col justify-center gap-3">
        {question.options.map((option, i) => (
          <ChoiceButton
            key={option}
            className="min-h-16! text-start"
            onChoose={() => {
              feedbackService.tap()
              const next = [...results, i === question.correctIndex]
              setResults(next)
              if (next.length === questions.length) onDone(next.filter(Boolean).length / next.length)
            }}
          >
            {option}
          </ChoiceButton>
        ))}
      </div>
    </section>
  )
}
