import { useEffect, useMemo, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { StressedText } from '../../components/StressedText'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { wordSeparator } from '../../engine/cjkReading'
import { soundMarkup, splitSentences } from '../../engine/prosody'
import type { ReadingPassage } from '../../engine/types'
import { usePhraseView } from '../scaffold/PhraseLine'
import { useReportProgress } from '../session/SessionProgress'
import { LevelWave } from '../shared/LevelWave'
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
  const pack = useActivePack()
  const { uiCopy } = pack
  const viewOf = usePhraseView()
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
  useReportProgress(sentences.length > 0 ? index / sentences.length : 0)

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

  const views = sentence.phrases.map(viewOf)
  const view = views.includes('sound_only')
    ? 'sound_only'
    : views.includes('with_sound')
      ? 'with_sound'
      : 'script'
  const markup = sentence.phrases.map((phrase) => phrase.prosodyMarkup ?? phrase.text).join(wordSeparator(pack))
  const model = { url: passage.audioUrl, startMs: sentence.startMs, endMs: sentence.endMs }

  const canCompare = ownUrl !== null && !isRecording && !isBusy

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
        {uiCopy.stressHintL1}
      </p>

      <div className="my-1 rounded-2xl border border-line bg-surface p-5 leading-relaxed">
        {view !== 'sound_only' && <StressedText markup={markup} className="text-2xl" />}
        {view !== 'script' && (
          <StressedText
            markup={sentence.phrases.map(soundMarkup).join(' ')}
            isSound
            className={view === 'sound_only' ? 'text-2xl' : 'mt-2 text-base'}
          />
        )}
      </div>
      <LevelWave recorder={recorder} />

      <MicProblem problem={recorder.problem} />
      {hasFailed && (
        <p role="status" className="text-sm text-warn">
          ההשמעה לא הצליחה. נסו שוב.
        </p>
      )}

      <div className="mt-auto flex flex-col gap-3">
        {/* Present from the start, so that nothing moves once there is a recording to compare. */}
        <div role="group" aria-label="להשוות את הקצב" className="grid grid-cols-3 gap-2">
          <SecondaryButton disabled={!canCompare} onClick={() => void play([model])}>
            הדגם
          </SecondaryButton>
          <SecondaryButton disabled={!canCompare} onClick={() => ownUrl && void play([ownUrl])}>
            אני
          </SecondaryButton>
          <SecondaryButton
            disabled={!canCompare}
            onClick={() => ownUrl && void play([model, ownUrl])}
          >
            ברצף
          </SecondaryButton>
        </div>
        <label className="touch-target flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={isTogether}
            disabled={isRecording || isBusy}
            onChange={(event) => setIsTogether(event.target.checked)}
            className="size-5 accent-(--accent)"
          />
          לדבר יחד עם הדגם (עדיף עם אוזניות)
        </label>
        <div className="grid grid-cols-2 gap-3">
          <SecondaryButton
            disabled={isRecording || isBusy}
            onClick={() => void play([model])}
            className="px-2!"
          >
            להקשיב לדגם
          </SecondaryButton>
          {isRecording ? (
            <PrimaryButton className="px-2!" onClick={() => void stopRecording()}>
              לעצור את ההקלטה
            </PrimaryButton>
          ) : (
            <SecondaryButton className="px-2!" disabled={isBusy} onClick={() => void record()}>
              {ownUrl ? 'להקליט שוב' : 'להקליט את עצמי'}
            </SecondaryButton>
          )}
        </div>
        <PrimaryButton disabled={isRecording || isBusy} onClick={next}>
          {index + 1 < sentences.length ? 'למשפט הבא' : 'להמשיך'}
        </PrimaryButton>
      </div>
    </section>
  )
}
