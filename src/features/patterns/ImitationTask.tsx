import { useCallback, useEffect, useMemo, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { packLabels } from '../../components/packLabels'
import { HeardToggle } from '../../components/HeardToggle'
import { Icon } from '../../components/icons'
import { MixedText } from '../../components/MixedText'
import { ListenButton } from '../../components/ListenButton'
import { type ScaffoldMode, ScaffoldedText } from '../../components/ScaffoldedText'
import { ChoiceButton, PrimaryButton } from '../../components/buttons'
import type { ImitationSentence } from '../../languages'
import { feedbackService } from '../../platform'
import { useSessionResults } from '../session/SessionResults'
import { AnswerPair, ItemVerdict, VerdictSlot } from '../shared/ItemVerdict'
import { SpeakingCheck, type SpeakingOutcome } from '../speaking/SpeakingCheck'
import { useClipPlayer } from '../shared/useClipPlayer'
import { DialectNote } from '../shared/DialectNote'

/** Enough for one sentence at a relaxed pace; a forgotten recording ends by itself. */
const MAX_RECORDING_MS = 9000

/**
 * Timed elicited imitation: hear a sentence, show that its meaning came through, then say it
 * from memory. Checking the meaning first keeps the repetition from being mere echo. What was
 * said is compared with the model, but nothing is stored, so this is no review of the pattern.
 */
export function ImitationTask({
  item,
  mode,
  onDone,
}: {
  item: ImitationSentence
  mode: ScaffoldMode
  onDone: () => void
}) {
  const [isUnderstood, setIsUnderstood] = useState(false)
  return isUnderstood ? (
    <Repeat item={item} mode={mode} onDone={onDone} />
  ) : (
    <MeaningCheck item={item} mode={mode} onDone={() => setIsUnderstood(true)} />
  )
}

function MeaningCheck({ item, mode, onDone }: Parameters<typeof ImitationTask>[0]) {
  const { audioUrl, questionL1, options, answer, sentence } = item
  const pack = useActivePack()
  const { play, playingUrl, hasFailed } = useClipPlayer()
  const [hasHeard, setHasHeard] = useState(false)
  const [choice, setChoice] = useState<number | null>(null)
  const { record } = useSessionResults()
  const isAnswered = choice !== null
  const isCorrect = choice === answer

  const listen = useCallback(async () => {
    if (await play([audioUrl])) setHasHeard(true)
  }, [play, audioUrl])
  useEffect(() => {
    void listen()
  }, [listen])

  const choose = (index: number) => {
    if (index === answer) feedbackService.success()
    else feedbackService.miss()
    record(index === answer)
    setChoice(index)
  }

  return (
    <section className="flex flex-1 flex-col gap-4">
      <h2 className="text-muted">{packLabels(pack).imitate}</h2>
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <ListenButton
          isPlaying={playingUrl !== null}
          hasFailed={hasFailed}
          onListen={() => void listen()}
        />
        {hasFailed && !isAnswered && (
          <p role="status" className="text-sm text-muted">
            ההשמעה לא התחילה. הקישו כדי להשמיע.
          </p>
        )}
        <p className={`text-center ${isAnswered ? '' : 'invisible'}`}>
          <ScaffoldedText text={sentence} mode={mode} className="font-reading text-lg" />
        </p>
      </div>
      <VerdictSlot>
        {isAnswered && (
          <ItemVerdict isCorrect={isCorrect}>
            {!isCorrect && <AnswerPair given={options[choice]} expected={options[answer]} />}
          </ItemVerdict>
        )}
      </VerdictSlot>

      <p className="text-center text-lg font-semibold"><MixedText isPlain>{questionL1}</MixedText></p>
      <div className="grid grid-cols-2 gap-3">
        {options.map((option, i) => (
          <ChoiceButton
            key={option}
            disabled={!hasHeard || isAnswered}
            onChoose={() => choose(i)}
            state={
              !isAnswered || (i !== answer && i !== choice)
                ? 'idle'
                : i === answer
                  ? 'correct'
                  : 'incorrect'
            }
          >
            {option}
          </ChoiceButton>
        ))}
      </div>
      <PrimaryButton disabled={!isAnswered && !hasFailed} onClick={onDone}>
        {hasFailed && !isAnswered ? 'לדלג' : 'עכשיו לומר בקול'}
      </PrimaryButton>
    </section>
  )
}

function Repeat({ item, mode, onDone }: Parameters<typeof ImitationTask>[0]) {
  const { audioUrl, sentence, heard } = item
  const { record, verify } = useSessionResults()
  const [isShown, setIsShown] = useState(false)
  const target = useMemo(() => ({ text: sentence, clip: audioUrl }), [sentence, audioUrl])

  const finish = (outcome: SpeakingOutcome) => {
    if (outcome !== 'unchecked') record(true)
    if (outcome === 'verified') verify()
    onDone()
  }

  return (
    <section className="flex flex-1 flex-col gap-3">
      <h2 className="text-xl font-bold">עכשיו אמרו את המשפט בקול</h2>
      <SpeakingCheck
        target={target}
        maxRecordingMs={MAX_RECORDING_MS}
        onJudged={() => setIsShown(true)}
        onDone={finish}
      >
        <div className="grid min-h-24 place-items-center card rounded-2xl p-4 text-center">
          {isShown ? (
            <p className="animate-enter">
              <ScaffoldedText
                text={sentence}
                mode={mode}
                className="font-reading text-xl leading-relaxed"
                soundClassName="text-base"
              />
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setIsShown(true)}
              className="touch-target focus-ring flex items-center gap-2 px-3 text-accent"
            >
              <Icon name="peek" className="size-5" />
              להציג את המשפט
            </button>
          )}
        </div>
        <DialectNote audioUrl={audioUrl} />
        {isShown && <HeardToggle items={[heard]} />}
      </SpeakingCheck>
    </section>
  )
}
