import { useEffect, useMemo, useRef, useState } from 'react'
import { StressedText } from '../../components/StressedText'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { splitSentences } from '../../engine/prosody'
import type { ReadingPassage } from '../../engine/types'
import { MicProblem } from '../shared/MicProblem'
import { useClipPlayer } from '../shared/useClipPlayer'
import { useRecorder } from '../shared/useRecorder'
import { useScrollToTop } from '../shared/useScrollToTop'

/** A forgotten recording ends by itself. */
const MAX_RECORDING_MS = 15_000

interface MicroShadowingProps {
  passage: ReadingPassage
  onFinish: () => void
  onSkip: () => void
}

/** Imitating the rhythm of a few sentences. Nothing here is scored or stored. */
export function MicroShadowing({ passage, onFinish, onSkip }: MicroShadowingProps) {
  const sentences = useMemo(() => {
    const all = splitSentences(passage.phrases)
    return passage.shadowingSentenceIndices.flatMap((index) => all[index] ?? [])
  }, [passage])
  const [index, setIndex] = useState(0)
  /** The learner's latest recording of the current sentence. */
  const [ownUrl, setOwnUrl] = useState<string | null>(null)
  const [isTogether, setIsTogether] = useState(false)
  const { play, stop: stopClips, hasFailed } = useClipPlayer()
  const recorder = useRecorder()
  const isRecording = recorder.status === 'recording'
  const isBusy = recorder.status === 'starting' || recorder.status === 'processing'

  useScrollToTop(index)

  const stopRecording = async () => {
    stopClips()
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

  const sentence = sentences[index]
  if (!sentence) {
    return (
      <section className="flex flex-1 flex-col justify-center gap-6 text-center">
        <p>אין בקטע הזה משפטים לחזרה בקול.</p>
        <PrimaryButton onClick={onSkip}>להמשיך</PrimaryButton>
      </section>
    )
  }

  const model = { url: passage.audioUrl, startMs: sentence.startMs, endMs: sentence.endMs }

  const record = async () => {
    stopClips()
    if ((await recorder.start()) && isTogether) void play([model])
  }

  const next = () => {
    stopClips()
    setOwnUrl(null)
    if (index + 1 < sentences.length) setIndex(index + 1)
    else onFinish()
  }

  return (
    <section className="flex flex-1 flex-col gap-5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm text-muted">
          משפט {index + 1} מתוך {sentences.length}
        </p>
        <button type="button" onClick={onSkip} className="touch-target -my-3 text-sm text-accent">
          לדלג על החלק הזה
        </button>
      </div>
      <p className="text-muted">
        הקשיבו למשפט, ואז אמרו אותו באותו קצב. ההברות הגדולות הן החזקות, והשאר קצרות וחלשות.
      </p>

      <StressedText
        markup={sentence.phrases.map((phrase) => phrase.prosodyMarkup).join(' ')}
        className="my-3 text-2xl leading-relaxed"
      />

      <SecondaryButton disabled={isRecording || isBusy} onClick={() => void play([model])}>
        להקשיב לדגם
      </SecondaryButton>

      {isRecording ? (
        <PrimaryButton onClick={() => void stopRecording()}>לעצור את ההקלטה</PrimaryButton>
      ) : (
        <SecondaryButton disabled={isBusy} onClick={() => void record()}>
          {ownUrl ? 'להקליט שוב' : 'להקליט את עצמי'}
        </SecondaryButton>
      )}
      <label className="touch-target flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={isTogether}
          disabled={isRecording || isBusy}
          onChange={(event) => setIsTogether(event.target.checked)}
          className="size-5 accent-accent"
        />
        לדבר יחד עם הדגם (עדיף עם אוזניות)
      </label>
      <MicProblem problem={recorder.problem} />
      {hasFailed && (
        <p role="status" className="text-sm text-alert">
          ההשמעה לא הצליחה. נסו שוב.
        </p>
      )}

      {ownUrl && !isRecording && !isBusy && (
        <div role="group" aria-labelledby="compare-heading">
          <h2 id="compare-heading" className="mb-2 text-sm text-muted">
            להשוות את הקצב
          </h2>
          <div className="grid grid-cols-3 gap-2">
            <SecondaryButton onClick={() => void play([model])}>הדגם</SecondaryButton>
            <SecondaryButton onClick={() => void play([ownUrl])}>אני</SecondaryButton>
            <SecondaryButton onClick={() => void play([model, ownUrl])}>ברצף</SecondaryButton>
          </div>
        </div>
      )}

      <PrimaryButton
        className="mt-auto"
        disabled={isRecording || isBusy}
        onClick={next}
      >
        {index + 1 < sentences.length ? 'למשפט הבא' : 'להמשיך'}
      </PrimaryButton>
    </section>
  )
}
