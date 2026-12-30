import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton } from '../../components/buttons'
import { TargetText } from '../../components/TargetText'
import { applyImplicitReadingCredit } from '../../engine/fsrs'
import { computeReadingSpeed } from '../../engine/metrics'
import { type ComprehensionResult, scoreComprehension } from '../../engine/reading'
import type { ReadingPassage } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { speedUnitText } from '../shared/speedUnitText'
import { QuestionForm } from './QuestionForm'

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
  const [answers, setAnswers] = useState<string[]>([])
  const [result, setResult] = useState<ComprehensionResult | null>(null)

  const submit = (submitted: string[]) => {
    setAnswers(submitted)
    const scored = scoreComprehension(questions, submitted, pack)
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
            {speedUnitText(pack.readingSpeedUnit)}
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

  return <QuestionForm questions={questions} onSubmit={submit} onSkip={onDone} />
}
