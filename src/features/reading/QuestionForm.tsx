import { type FormEvent, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { TargetText } from '../../components/TargetText'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import type { ComprehensionQuestion } from '../../engine/types'

interface QuestionFormProps {
  questions: readonly ComprehensionQuestion[]
  onSubmit: (answers: string[]) => void
  onSkip: () => void
}

/** Open questions about a text that is no longer visible. */
export function QuestionForm({ questions, onSubmit, onSkip }: QuestionFormProps) {
  const { uiCopy } = useActivePack()
  const [answers, setAnswers] = useState<string[]>(() => questions.map(() => ''))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSubmit(answers)
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold">מה נשאר מהסיפור?</h2>
        <p className="mt-1 text-muted">{uiCopy.answerHintL1}</p>
      </div>
      {questions.map((question, i) => (
        <label key={question.id} className="block">
          <span className="font-semibold">{question.prompt}</span>
          <TargetText as="div" className="mt-2">
            <textarea
              value={answers[i]}
              onChange={(event) =>
                setAnswers(answers.map((answer, j) => (j === i ? event.target.value : answer)))
              }
              rows={2}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              className="w-full rounded-xl border-2 border-edge bg-elevated px-4 py-3 focus:border-accent focus:outline-none"
            />
          </TargetText>
        </label>
      ))}
      <div className="mt-auto flex gap-3">
        <PrimaryButton
          type="submit"
          className="flex-1"
          disabled={answers.every((answer) => answer.trim() === '')}
        >
          לבדוק
        </PrimaryButton>
        <SecondaryButton onClick={onSkip}>לדלג</SecondaryButton>
      </div>
    </form>
  )
}
