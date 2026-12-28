import { type FormEvent, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { TargetText } from '../../components/TargetText'
import { applyImplicitReadingCredit } from '../../engine/fsrs'
import { computeReadingSpeed } from '../../engine/metrics'
import { type ComprehensionResult, scoreComprehension } from '../../engine/reading'
import type { ReadingPassage } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'

interface ComprehensionCheckProps {
  passage: ReadingPassage
  /** Duration of the silent pass; `null` if it was skipped. */
  silentReadingMs: number | null
  onDone: () => void
}

export function ComprehensionCheck({ passage, silentReadingMs, onDone }: ComprehensionCheckProps) {
  const pack = useActivePack()
  const { updateUnit } = useLearner()
  const questions = passage.comprehensionQuestions
  const [answers, setAnswers] = useState<string[]>(() => questions.map(() => ''))
  const [result, setResult] = useState<ComprehensionResult | null>(null)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const scored = scoreComprehension(questions, answers, pack)
    const now = new Date()
    for (const id of new Set(passage.phrases.flatMap((phrase) => phrase.unitIds))) {
      updateUnit(id, (unit) =>
        applyImplicitReadingCredit(unit, { now, comprehensionPassed: scored.passed }),
      )
    }
    setResult(scored)
    window.scrollTo(0, 0)
  }

  if (result) {
    const speed =
      silentReadingMs === null
        ? null
        : computeReadingSpeed(
            passage.unitCount,
            silentReadingMs,
            result.ratio,
            pack.thresholds.comprehensionGateMin,
          )
    return (
      <section className="flex flex-1 flex-col gap-6">
        <h2 className="text-xl font-bold">
          {result.passed ? 'הבנתם את הקטע' : 'כדאי לחזור לקטע הזה בפעם אחרת'}
        </h2>
        {speed?.isValid && (
          <p>
            קצב הקריאה השקטה: כ-{Math.round(speed.speedPerMin)}{' '}
            {pack.readingSpeedUnit === 'wpm' ? 'מילים' : 'תווים'} לדקה
          </p>
        )}
        {questions.map((question, i) => (
          <div key={question.id}>
            <p className="font-semibold">{question.prompt}</p>
            {answers[i]?.trim() && (
              <TargetText as="p" className="mt-2 text-muted">
                {answers[i]}
              </TargetText>
            )}
            <p className="mt-2 text-sm text-muted">תשובה אפשרית:</p>
            <TargetText as="p">{question.modelAnswer}</TargetText>
          </div>
        ))}
        <PrimaryButton className="mt-auto" onClick={onDone}>
          להמשיך
        </PrimaryButton>
      </section>
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold">מה נשאר מהסיפור?</h2>
        <p className="mt-1 text-muted">ענו באנגלית פשוטה. גם מילים בודדות מספיקות.</p>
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
              className="w-full rounded-xl border-2 border-line bg-surface px-4 py-3 focus:border-accent focus:outline-none"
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
        <SecondaryButton onClick={onDone}>לדלג</SecondaryButton>
      </div>
    </form>
  )
}
