import { useCallback, useEffect, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { MixedText } from '../../components/MixedText'
import { ListenButton } from '../../components/ListenButton'
import { AnnotatedText } from '../../components/AnnotatedText'
import { useScaffold } from '../../components/ScaffoldContext'
import { ScaffoldedText } from '../../components/ScaffoldedText'
import { TargetText } from '../../components/TargetText'
import { ChoiceButton, PrimaryButton } from '../../components/buttons'
import type { SoundPickItem } from '../../languages'
import { feedbackService } from '../../platform'
import { AnswerPair, ItemVerdict, VerdictSlot } from '../shared/ItemVerdict'
import { useClipPlayer } from '../shared/useClipPlayer'

interface SoundPickTaskProps {
  item: SoundPickItem
  onAnswer: (isCorrect: boolean) => void
  onDone: () => void
}

/** Hearing a word and matching what was heard with a spelling. */
export function SoundPickTask({ item, onAnswer, onDone }: SoundPickTaskProps) {
  const { promptL1, word, audioUrl, options, answer, isItalic } = item
  const { play, playingUrl, hasFailed } = useClipPlayer()
  const [hasHeard, setHasHeard] = useState(false)
  const [choice, setChoice] = useState<number | null>(null)
  const { targetDir } = useActivePack()
  const { canRead } = useScaffold()
  const isAnswered = choice !== null
  const isCorrect = choice === answer

  const playWord = useCallback(() => play([audioUrl], () => setHasHeard(true)), [play, audioUrl])
  useEffect(() => {
    void playWord()
  }, [playWord])

  const choose = (index: number) => {
    if (isAnswered) return
    if (index === answer) feedbackService.success()
    else feedbackService.miss()
    setChoice(index)
    onAnswer(index === answer)
  }

  return (
    <section className="flex flex-1 flex-col gap-4">
      {/* Two lines at most, so the button below stays put from item to item. */}
      <h2 className="min-h-12 text-muted">
        <MixedText>{promptL1}</MixedText>
      </h2>
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <ListenButton
          isPlaying={playingUrl !== null}
          hasFailed={hasFailed}
          onListen={() => void playWord()}
        />
      </div>
      <VerdictSlot>
        {isAnswered && (
          <ItemVerdict isCorrect={isCorrect}>
            <p className="text-muted">
              שמעתם:{' '}
              <TargetText className="text-ink">
                <AnnotatedText text={word} moment="always" />
              </TargetText>
            </p>
            {!isCorrect && (
              <AnswerPair
                given={<TargetText>{options[choice]}</TargetText>}
                expected={<TargetText>{options[answer]}</TargetText>}
              />
            )}
          </ItemVerdict>
        )}
      </VerdictSlot>
      <div dir={targetDir} className="grid grid-cols-2 gap-3">
        {options.map((option, i) => (
          <ChoiceButton
            key={option}
            disabled={!hasHeard || isAnswered}
            onChoose={() => choose(i)}
            className={`font-reading text-2xl ${isItalic ? 'italic' : ''}`}
            state={
              !isAnswered || (i !== answer && i !== choice)
                ? 'idle'
                : i === answer
                  ? 'correct'
                  : 'incorrect'
            }
          >
            <ScaffoldedText
              text={option}
              soundClassName="text-base"
              isRecall={!isAnswered && options.every(canRead)}
              rubyMoment="always"
            />
          </ChoiceButton>
        ))}
      </div>
      <PrimaryButton disabled={!isAnswered && !hasFailed} onClick={onDone}>
        {hasFailed && !isAnswered ? 'לדלג' : 'להמשיך'}
      </PrimaryButton>
    </section>
  )
}
