import { useCallback, useEffect, useState } from 'react'
import { ChoiceButton, PrimaryButton, SecondaryButton } from '../../components/buttons'
import { TargetText } from '../../components/TargetText'
import { useLearner } from '../learner/LearnerContext'
import { useClipPlayer } from '../shared/useClipPlayer'
import type { HvptTrial } from './buildDrillSteps'

export function HvptDrill({ trial, onDone }: { trial: HvptTrial; onDone: () => void }) {
  const { seed, recordHvpt } = useLearner()
  const { play, hasFailed } = useClipPlayer()
  const [hasHeard, setHasHeard] = useState(false)
  const [choice, setChoice] = useState<number | null>(null)
  const isAnswered = choice !== null

  const urls = trial.words.map((word) => seed.hvpt.audioUrl(word, trial.speakerId))
  const answerUrl = urls[trial.answer]!

  const playAnswer = useCallback(
    () => play([answerUrl], () => setHasHeard(true)),
    [play, answerUrl],
  )
  const answer = (index: number) => {
    setChoice(index)
    recordHvpt(trial.contrastId, index === trial.answer)
  }

  useEffect(() => {
    void playAnswer()
  }, [playAnswer])

  return (
    <section className="flex flex-1 flex-col gap-6">
      <h2 className="text-muted">איזו מילה שמעתם?</h2>
      <SecondaryButton onClick={() => void (isAnswered ? play(urls) : playAnswer())}>
        {isAnswered ? 'להשמיע את שתי המילים' : hasFailed ? 'להשמיע' : 'להשמיע שוב'}
      </SecondaryButton>

      <p role="status" className="min-h-6 text-center font-semibold">
        {isAnswered &&
          (choice === trial.answer ? (
            <span className="text-accent">נכון</span>
          ) : (
            <span className="text-alert">
              הפעם זו הייתה <TargetText>{trial.words[trial.answer]}</TargetText>
            </span>
          ))}
      </p>

      <TargetText as="div" className="mt-auto grid grid-cols-2 gap-3">
        {trial.words.map((word, i) => (
          <ChoiceButton
            key={word}
            disabled={!hasHeard || isAnswered}
            onClick={() => answer(i)}
            className="text-2xl"
            state={
              !isAnswered || (i !== trial.answer && i !== choice)
                ? 'idle'
                : i === trial.answer
                  ? 'correct'
                  : 'incorrect'
            }
          >
            {word}
          </ChoiceButton>
        ))}
      </TargetText>

      <PrimaryButton disabled={!isAnswered && !hasFailed} onClick={onDone}>
        {hasFailed && !isAnswered ? 'לדלג' : 'להמשיך'}
      </PrimaryButton>
    </section>
  )
}
