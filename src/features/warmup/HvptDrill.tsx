import { useCallback, useEffect, useState } from 'react'
import { ChoiceButton, PrimaryButton } from '../../components/buttons'
import { GeminateLetters } from '../../components/GeminateLetters'
import { PlayingBars } from '../../components/PlayingBars'
import { ScaffoldedText } from '../../components/ScaffoldedText'
import { useScaffold } from '../../components/ScaffoldContext'
import { useActivePack } from '../../components/ActivePackContext'
import { TargetText } from '../../components/TargetText'
import { MixedText } from '../../components/MixedText'
import { feedbackService } from '../../platform'
import { useRefresher } from '../foundations/RefresherContext'
import { useLearner } from '../learner/LearnerContext'
import { useClipPlayer } from '../shared/useClipPlayer'
import type { HvptTrial } from './buildDrillSteps'

export function HvptDrill({ trial, onDone }: { trial: HvptTrial; onDone: () => void }) {
  const { seed, recordHvpt } = useLearner()
  const { uiCopy, targetDir, l1Dir } = useActivePack()
  const { canRead } = useScaffold()
  const { noteMiss } = useRefresher()
  const { play, playingUrl, hasFailed } = useClipPlayer()
  const [hasHeard, setHasHeard] = useState(false)
  const [choice, setChoice] = useState<number | null>(null)
  const isAnswered = choice !== null
  const isCorrect = choice === trial.answer

  const urls = trial.words.map((word, i) =>
    seed.hvpt.audioUrl(word, trial.regions?.[i]?.speakerId ?? trial.speakerId),
  )
  const answerRegion = trial.regions?.[trial.answer]?.labelL1
  const answerUrl = urls[trial.answer]!

  const isDraft = seed.clipInfo?.(answerUrl)?.source === 'synthetic_placeholder'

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
      <h2 className="flex min-h-6 items-center justify-between gap-3 text-muted">
        {trial.regions ? (uiCopy.regionQuestionL1 ?? 'מאיפה מי שדיבר?') : 'איזו מילה שמעתם?'}
        {isDraft && uiCopy.draftAudioBadgeL1 && (
          <span data-draft-audio className="rounded-full bg-tint px-2.5 py-0.5 text-xs text-muted">
            {uiCopy.draftAudioBadgeL1}
          </span>
        )}
      </h2>

      {trial.noteL1 && (
        <p data-sound-note className="rounded-2xl bg-tint px-4 py-3 text-sm leading-relaxed">
          <MixedText isPlain>{trial.noteL1}</MixedText>
        </p>
      )}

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
                <MixedText isPlain>
                  {answerRegion
                    ? `הפעם זה היה ${answerRegion}`
                    : trial.spelled && trial.meaningsL1
                      ? `הפעם זה היה ״${trial.meaningsL1[trial.answer]}״`
                      : `הפעם זו הייתה {${trial.words[trial.answer]}}`}
                </MixedText>
              )}
            </span>
          )}
        </p>
      </div>

      <p className="h-5 text-center text-sm text-muted">
        {isAnswered && 'הקישו על כל תשובה כדי להשוות ביניהן'}
      </p>
      {/* After the answer the same two buttons play their words, so the ear can go back and forth. */}
      <div dir={targetDir} className="grid grid-cols-2 gap-3">
        {trial.words.map((word, i) => (
          <ChoiceButton
            key={i}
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
            {trial.spelled ? (
              <TargetText>
                <GeminateLetters
                  text={trial.spelled[i]!.text}
                  indices={trial.spelled[i]!.geminateIndices}
                  fade="light"
                />
              </TargetText>
            ) : (
              <ScaffoldedText
                text={word}
                soundClassName="text-base"
                isRecall={!isAnswered && trial.words.every(canRead)}
                rubyMoment="always"
              />
            )}
            {trial.meaningsL1 && (
              <bdi dir={l1Dir} data-meaning className="font-l1 text-sm text-muted">
                {trial.meaningsL1[i]}
              </bdi>
            )}
            {trial.regions && (
              <bdi dir={l1Dir} data-region className="font-l1 text-sm">
                {trial.regions[i]!.labelL1}
              </bdi>
            )}
            <span className={`flex h-4 ${isAnswered ? '' : 'invisible'}`}>
              <PlayingBars isPlaying={isAnswered && playingUrl === urls[i]} className="h-4" />
            </span>
          </ChoiceButton>
        ))}
      </div>

      <PrimaryButton disabled={!isAnswered && !hasFailed} onClick={onDone}>
        {hasFailed && !isAnswered ? 'לדלג' : 'להמשיך'}
      </PrimaryButton>
    </section>
  )
}
