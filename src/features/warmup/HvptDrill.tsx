import { useCallback, useEffect, useState } from 'react'
import { ChoiceButton, PrimaryButton } from '../../components/buttons'
import { PlayingBars } from '../../components/PlayingBars'
import { TargetText } from '../../components/TargetText'
import { feedbackService } from '../../platform'
import { useRefresher } from '../foundations/RefresherContext'
import { useLearner } from '../learner/LearnerContext'
import { useClipPlayer } from '../shared/useClipPlayer'
import type { HvptTrial } from './buildDrillSteps'

export function HvptDrill({ trial, onDone }: { trial: HvptTrial; onDone: () => void }) {
  const { seed, recordHvpt } = useLearner()
  const { noteMiss } = useRefresher()
  const { play, playingUrl, hasFailed } = useClipPlayer()
  const [hasHeard, setHasHeard] = useState(false)
  const [choice, setChoice] = useState<number | null>(null)
  const isAnswered = choice !== null
  const isCorrect = choice === trial.answer

  const urls = trial.words.map((word) => seed.hvpt.audioUrl(word, trial.speakerId))
  const answerUrl = urls[trial.answer]!

  const playAnswer = useCallback(
    () => play([answerUrl], () => setHasHeard(true)),
    [play, answerUrl],
  )
  const answer = (index: number) => {
    if (index === trial.answer) feedbackService.success()
    else feedbackService.miss()
    setChoice(index)
    recordHvpt(trial.contrastId, index === trial.answer)
    if (index !== trial.answer) noteMiss({ kind: 'sound', contrastId: trial.contrastId })
  }

  useEffect(() => {
    void playAnswer()
  }, [playAnswer])

  return (
    <section className="flex flex-1 flex-col gap-4">
      <h2 className="text-muted">איזו מילה שמעתם?</h2>

      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => void playAnswer()}
          className="pressable focus-ring flex h-32 w-32 flex-col items-center justify-center gap-3 rounded-full border border-line bg-surface active:bg-tint"
        >
          <PlayingBars isPlaying={playingUrl !== null} className="h-9" />
          <span className="text-sm text-muted">{hasFailed ? 'להשמיע' : 'להשמיע שוב'}</span>
        </button>
        <p role="status" className="h-6 font-semibold">
          {isAnswered && (
            <span className={`animate-enter block ${isCorrect ? 'text-success' : 'text-warn'}`}>
              {isCorrect ? (
                'נכון'
              ) : (
                <>
                  הפעם זו הייתה <TargetText>{trial.words[trial.answer]}</TargetText>
                </>
              )}
            </span>
          )}
        </p>
      </div>

      <p className="h-5 text-center text-sm text-muted">
        {isAnswered && 'הקישו על כל מילה כדי להשוות ביניהן'}
      </p>
      {/* After the answer the same two buttons play their words, so the ear can go back and forth. */}
      <TargetText as="div" className="grid grid-cols-2 gap-3">
        {trial.words.map((word, i) => (
          <ChoiceButton
            key={word}
            disabled={!hasHeard && !isAnswered}
            onChoose={() => (isAnswered ? void play([urls[i]!]) : answer(i))}
            className="flex flex-col items-center justify-center gap-1 text-2xl"
            state={
              !isAnswered || (i !== trial.answer && i !== choice)
                ? 'idle'
                : i === trial.answer
                  ? 'correct'
                  : 'incorrect'
            }
          >
            {word}
            <span className={`flex h-4 ${isAnswered ? '' : 'invisible'}`}>
              <PlayingBars isPlaying={isAnswered && playingUrl === urls[i]} className="h-4" />
            </span>
          </ChoiceButton>
        ))}
      </TargetText>

      <PrimaryButton disabled={!isAnswered && !hasFailed} onClick={onDone}>
        {hasFailed && !isAnswered ? 'לדלג' : 'להמשיך'}
      </PrimaryButton>
    </section>
  )
}
