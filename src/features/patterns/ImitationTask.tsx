import { useCallback, useEffect, useRef, useState } from 'react'
import { HeardToggle } from '../../components/HeardToggle'
import { MixedText } from '../../components/MixedText'
import { PlayingBars } from '../../components/PlayingBars'
import { type ScaffoldMode, ScaffoldedText } from '../../components/ScaffoldedText'
import { ChoiceButton, PrimaryButton, SecondaryButton } from '../../components/buttons'
import type { ImitationSentence } from '../../languages'
import { feedbackService } from '../../platform'
import { LevelWave } from '../shared/LevelWave'
import { MicProblem } from '../shared/MicProblem'
import { useClipPlayer } from '../shared/useClipPlayer'
import { useRecorder } from '../shared/useRecorder'
import { DialectNote } from '../shared/DialectNote'

/** Enough for one sentence at a relaxed pace; a forgotten recording ends by itself. */
const MAX_RECORDING_MS = 9000

/**
 * Timed elicited imitation: hear a sentence, show that its meaning came through, then say it
 * from memory. Checking the meaning first keeps the repetition from being mere echo. Nothing
 * is judged or stored, so this is no review of the pattern.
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
  const { play, playingUrl, hasFailed } = useClipPlayer()
  const [hasHeard, setHasHeard] = useState(false)
  const [choice, setChoice] = useState<number | null>(null)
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
    setChoice(index)
  }

  return (
    <section className="flex flex-1 flex-col gap-4">
      <h2 className="text-muted">הקשיבו למשפט, וענו מיד מה הבנתם.</h2>
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => void listen()}
          className="pressable focus-ring flex h-32 w-32 flex-col items-center justify-center gap-3 rounded-full border border-line bg-surface active:bg-tint"
        >
          <PlayingBars isPlaying={playingUrl !== null} className="h-9" />
          <span className="text-sm text-muted">{hasFailed ? 'להשמיע' : 'להשמיע שוב'}</span>
        </button>
        <div role="status" className="grid min-h-20 place-items-center text-center">
          {hasFailed && !isAnswered && (
            <p className="text-sm text-muted">ההשמעה לא התחילה. הקישו כדי להשמיע.</p>
          )}
          {isAnswered && (
            <div className="animate-enter">
              <p className={`font-semibold ${isCorrect ? 'text-success' : 'text-warn'}`}>
                {isCorrect ? 'נכון' : `הכוונה: ${options[answer]}`}
              </p>
              <p className="mt-1">
                <ScaffoldedText text={sentence} mode={mode} className="font-reading text-lg" />
              </p>
            </div>
          )}
        </div>
      </div>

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
  const { play, stop: stopClips } = useClipPlayer()
  const recorder = useRecorder()
  const [ownUrl, setOwnUrl] = useState<string | null>(null)
  const [isShown, setIsShown] = useState(false)
  const isRecording = recorder.status === 'recording'
  const isBusy = recorder.status === 'starting' || recorder.status === 'processing'
  const canCompare = ownUrl !== null && !isRecording && !isBusy

  const stopRecording = async () => {
    const recording = await recorder.stop()
    if (recording) setOwnUrl(recording.url)
  }
  const stopRecordingRef = useRef(stopRecording)
  useEffect(() => {
    stopRecordingRef.current = stopRecording
  })
  useEffect(() => {
    if (!isRecording) return
    const timer = setTimeout(() => void stopRecordingRef.current(), MAX_RECORDING_MS)
    return () => clearTimeout(timer)
  }, [isRecording])

  const record = () => {
    stopClips()
    void recorder.start()
  }

  return (
    <section className="flex flex-1 flex-col gap-4">
      <h2 className="text-xl font-bold">עכשיו אמרו את המשפט בקול</h2>
      <p className="text-muted">מהזיכרון, במילים שזכורות לכם. לא חייב לצאת מדויק.</p>

      <div className="grid min-h-28 place-items-center rounded-2xl border border-line bg-surface p-4 text-center">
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
            className="touch-target focus-ring px-3 text-accent"
          >
            להציג את המשפט
          </button>
        )}
      </div>
      <DialectNote audioUrl={audioUrl} />
      {isShown && <HeardToggle items={[heard]} />}
      <LevelWave recorder={recorder} />
      <MicProblem problem={recorder.problem} />

      <div className="mt-auto flex flex-col gap-3">
        <div role="group" aria-label="להשוות לדגם" className="grid grid-cols-3 gap-2">
          <SecondaryButton
            className="px-2!"
            disabled={isRecording || isBusy}
            onClick={() => void play([audioUrl])}
          >
            הדגם
          </SecondaryButton>
          <SecondaryButton
            className="px-2!"
            disabled={!canCompare}
            onClick={() => ownUrl && void play([ownUrl])}
          >
            אני
          </SecondaryButton>
          <SecondaryButton
            className="px-2!"
            disabled={!canCompare}
            onClick={() => ownUrl && void play([audioUrl, ownUrl])}
          >
            ברצף
          </SecondaryButton>
        </div>
        {isRecording ? (
          <PrimaryButton onClick={() => void stopRecording()}>לעצור את ההקלטה</PrimaryButton>
        ) : (
          <SecondaryButton disabled={isBusy} onClick={record}>
            {ownUrl ? 'להקליט שוב' : 'להקליט את עצמי'}
          </SecondaryButton>
        )}
        <PrimaryButton
          disabled={isRecording || isBusy}
          onClick={() => {
            stopClips()
            onDone()
          }}
        >
          אמרתי, להמשיך
        </PrimaryButton>
      </div>
    </section>
  )
}
