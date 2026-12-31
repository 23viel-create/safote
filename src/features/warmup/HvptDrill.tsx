import { useCallback, useEffect, useState } from 'react'
import { ChoiceButton, PrimaryButton } from '../../components/buttons'
import { GeminateLetters } from '../../components/GeminateLetters'
import { ListenButton } from '../../components/ListenButton'
import { PlayingBars } from '../../components/PlayingBars'
import { ScaffoldedText } from '../../components/ScaffoldedText'
import { useScaffold } from '../../components/ScaffoldContext'
import { useActivePack } from '../../components/ActivePackContext'
import { packLabels } from '../../components/packLabels'
import { TargetText } from '../../components/TargetText'
import { MixedText } from '../../components/MixedText'
import { feedbackService } from '../../platform'
import { useRefresher } from '../foundations/RefresherContext'
import { useLearner } from '../learner/LearnerContext'
import { useSessionResults } from '../session/SessionResults'
import { AnswerPair, ItemVerdict, VerdictSlot } from '../shared/ItemVerdict'
import { useClipPlayer } from '../shared/useClipPlayer'
import type { HvptTrial } from './buildDrillSteps'

export function HvptDrill({ trial, onDone }: { trial: HvptTrial; onDone: () => void }) {
  const { seed, recordHvpt } = useLearner()
  const pack = useActivePack()
  const { uiCopy, targetDir, l1Dir } = pack
  const { canRead } = useScaffold()
  const { noteMiss } = useRefresher()
  const { record } = useSessionResults()
  const { play, playingUrl, hasFailed } = useClipPlayer()
  const [hasHeard, setHasHeard] = useState(false)
  const [choice, setChoice] = useState<number | null>(null)
  const isAnswered = choice !== null
  const isCorrect = choice === trial.answer

  const urls = trial.words.map((word, i) =>
    seed.hvpt.audioUrl(word, trial.regions?.[i]?.speakerId ?? trial.speakerId),
  )
  const answerUrl = urls[trial.answer]!

  /** What an answer is called: its region, its meaning where both are spelled alike, or itself. */
  const nameOf = (index: number) => {
    const region = trial.regions?.[index]?.labelL1
    if (region) return region
    if (trial.spelled && trial.meaningsL1) return `״${trial.meaningsL1[index]}״`
    return <TargetText>{trial.words[index]}</TargetText>
  }

  const isDraft = seed.clipInfo?.(answerUrl)?.source === 'synthetic_placeholder'

  const playAnswer = useCallback(
    () => play([answerUrl], () => setHasHeard(true)),
    [play, answerUrl],
  )
  const answer = (index: number) => {
    if (index === trial.answer) feedbackService.success()
    else feedbackService.miss()
    record(index === trial.answer)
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
        {trial.regions ? (uiCopy.regionQuestionL1 ?? 'מאיפה מי שדיבר?') : packLabels(pack).heardWord}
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
        <ListenButton
          isPlaying={playingUrl !== null}
          hasFailed={hasFailed}
          onListen={() => void playAnswer()}
        />
      </div>
      <VerdictSlot>
        {isAnswered && (
          <ItemVerdict isCorrect={isCorrect}>
            {!isCorrect && <AnswerPair given={nameOf(choice)} expected={nameOf(trial.answer)} />}
          </ItemVerdict>
        )}
      </VerdictSlot>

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
