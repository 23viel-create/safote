import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { AnnotatedText } from '../../components/AnnotatedText'
import { useScaffold } from '../../components/ScaffoldContext'
import { HeardToggle } from '../../components/HeardToggle'
import { PlayingBars } from '../../components/PlayingBars'
import type { ScaffoldMode } from '../../components/ScaffoldedText'
import { TargetText } from '../../components/TargetText'
import { Transliteration } from '../../components/Transliteration'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import {
  CALL_LATENCY_START_MS,
  applyCallResponse,
  latencyTargetOf,
  scoreCallResponse,
} from '../../engine/patterns'
import { findSpeechOnsetMs } from '../../engine/vad'
import type { CallResponse } from '../../languages'
import { feedbackService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { RawValue } from '../progress/RawValue'
import { RootText } from '../scaffold/RootText'
import { usePreferences } from '../settings/PreferencesContext'
import { LevelWave } from '../shared/LevelWave'
import { ResponseLatency } from '../shared/ResponseLatency'
import { MicProblem } from '../shared/MicProblem'
import { type Clip, useClipPlayer } from '../shared/useClipPlayer'
import { useRecorder } from '../shared/useRecorder'
import { DialectNote } from '../shared/DialectNote'

/** Room to finish a reply that began at the last moment. */
const REPLY_TAIL_MS = 1800
/** Kept before the first sound of the learner's reply when it is played back. */
const LEAD_IN_MS = 120

/** How replies are timed. The learner chooses once, and the block keeps to it. */
export type ReplyInput = 'unset' | 'voice' | 'tap'

interface CallResponseTaskProps {
  patternId: string
  exchange: CallResponse
  mode: ScaffoldMode
  input: ReplyInput
  onChooseInput: (input: 'voice' | 'tap') => void
  onDone: () => void
}

/**
 * Someone says a social formula, and the learner answers aloud before the time is up. The time
 * gets shorter with every reply that made it. Whether the words were right is for the learner
 * to hear, next to the model: nothing here judges speech.
 */
export function CallResponseTask({
  patternId,
  exchange,
  mode,
  input,
  onChooseInput,
  onDone,
}: CallResponseTaskProps) {
  const { call, callL1, callAudioUrl, reply, replyL1, replyAudioUrl, echoRoot, callHeard, replyHeard } =
    exchange
  const { seed, patterns, updatePattern } = useLearner()
  const { advancedMetricsMode } = usePreferences()
  const { play, stop: stopClips, playingUrl, hasFailed } = useClipPlayer()
  const recorder = useRecorder()
  const [phase, setPhase] = useState<'ready' | 'call' | 'reply' | 'compare'>('ready')
  const [latencyMs, setLatencyMs] = useState<number | null>(null)
  const [ownClip, setOwnClip] = useState<Clip | null>(null)
  // Fixed for the item, since the answer shortens the next target.
  const [targetMs] = useState(() => latencyTargetOf(patterns.find(({ id }) => id === patternId)!))
  const timesRef = useRef({ recordingAtMs: 0, dueAtMs: 0 })
  const isVoice = recorder.status === 'recording'
  const isVoiceRef = useRef(false)

  const begin = async (withVoice: boolean) => {
    if (withVoice) {
      if (!(await recorder.start())) return
      timesRef.current.recordingAtMs = performance.now()
    }
    isVoiceRef.current = withVoice
    setPhase('call')
    const speechMs = seed.clipInfo?.(callAudioUrl)?.speechEndMs
    const hasPlayed = await play([callAudioUrl], () => {
      if (speechMs === undefined) return
      timesRef.current.dueAtMs = performance.now() + speechMs
      dueTimerRef.current = setTimeout(() => setPhase('reply'), speechMs)
    })
    if (!hasPlayed || speechMs !== undefined) return
    // Without a recorded length, the end of the clip is the end of the call.
    timesRef.current.dueAtMs = performance.now()
    setPhase('reply')
  }
  const dueTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(dueTimerRef.current), [])

  // Once the way of answering is chosen, every call simply comes.
  const beginRef = useRef(begin)
  useEffect(() => {
    beginRef.current = begin
  })
  useEffect(() => {
    if (input !== 'unset') void beginRef.current(input === 'voice')
    // Only on entering the item: choosing a way starts the first call itself.
  }, [])

  const finish = async (repliedAtMs: number | null) => {
    if (phase === 'compare') return
    // Nothing was heard, so there was nothing to answer.
    if (hasFailed) return onDone()
    clearTimeout(dueTimerRef.current)
    setPhase('compare')
    stopClips()
    const { recordingAtMs, dueAtMs } = timesRef.current
    if (isVoiceRef.current) {
      const recording = await recorder.stop()
      if (recording) {
        const fromMs = Math.max(0, dueAtMs - recordingAtMs)
        const onsetMs = findSpeechOnsetMs(recording.pcmSamples, recording.sampleRate, fromMs)
        setLatencyMs(onsetMs)
        setOwnClip({
          url: recording.url,
          startMs: Math.max(0, fromMs + (onsetMs ?? 0) - LEAD_IN_MS),
          endMs: recording.durationMs,
        })
      }
    } else if (repliedAtMs !== null) {
      setLatencyMs(Math.max(0, repliedAtMs - dueAtMs))
    }
    void play([replyAudioUrl])
  }
  const finishRef = useRef(finish)
  useEffect(() => {
    finishRef.current = finish
  })
  useEffect(() => {
    if (phase !== 'reply') return
    const timer = setTimeout(() => void finishRef.current(null), targetMs + REPLY_TAIL_MS)
    return () => clearTimeout(timer)
  }, [phase, targetMs])

  const answer = useCallback(
    (isCorrect: boolean) => {
      updatePattern(patternId, (current) =>
        applyCallResponse(current, { latencyMs, isCorrect }, new Date()),
      )
      if (isCorrect) feedbackService.success()
      else feedbackService.miss()
      stopClips()
      onDone()
    },
    [updatePattern, patternId, latencyMs, stopClips, onDone],
  )

  const isBusy = recorder.status === 'starting' || recorder.status === 'processing'
  const { isWithinTarget } = scoreCallResponse({ latencyMs, isCorrect: true }, targetMs)

  return (
    <section className="flex flex-1 flex-col gap-4">
      <h2 className="text-muted">
        {phase === 'compare' ? 'השוו לתשובה המקובלת' : 'הקשיבו, וענו מיד בקול'}
      </h2>
      <DialectNote audioUrl={callAudioUrl} />

      <div className="grid min-h-56 flex-1 content-center justify-items-center gap-3 card rounded-2xl p-4 text-center">
        {phase === 'compare' ? (
          <div className="animate-enter flex flex-col gap-4">
            <Line text={call} glossL1={callL1} echoRoot={echoRoot} mode={mode} />
            <Line text={reply} glossL1={replyL1} echoRoot={echoRoot} mode={mode} isMain />
            <HeardToggle items={[callHeard, replyHeard]} />
          </div>
        ) : (
          <>
            <PlayingBars isPlaying={phase === 'call' && playingUrl !== null} className="h-12" />
            <p className="text-lg font-semibold">{callL1}</p>
            {isVoice && <LevelWave recorder={recorder} />}
          </>
        )}
      </div>

      {/* The full line is the time allowed at the very beginning. */}
      <div
        aria-hidden="true"
        className={`h-1.5 overflow-hidden rounded-full bg-tint ${phase === 'compare' ? 'invisible' : ''}`}
      >
        <div
          data-reply-window
          style={
            {
              width: `${(targetMs / CALL_LATENCY_START_MS) * 100}%`,
              '--window-ms': `${targetMs}ms`,
            } as CSSProperties
          }
          className={`h-full rounded-full bg-accent ${phase === 'reply' ? 'reply-window' : ''}`}
        />
      </div>

      <div role="status" className="min-h-10 text-center text-sm">
        {phase === 'compare' ? (
          <span className={isWithinTarget ? 'text-success' : 'text-muted'}>
            {isBusy
              ? 'רגע…'
              : latencyMs === null
                ? 'לא נקלטה תשובה בזמן. אפשר לומר אותה עכשיו, יחד עם הדגם.'
                : isWithinTarget
                  ? 'עניתם בזמן. בפעם הבאה יהיה קצת פחות.'
                  : 'התשובה באה קצת אחרי הזמן. הזמן לא מתקצר עד שזה זורם.'}
            {!isBusy && <ResponseLatency rtMs={latencyMs} />}
          </span>
        ) : (
          <MicProblem problem={recorder.problem} />
        )}
        {hasFailed && phase !== 'compare' && (
          <span className="text-muted">ההקלטה לא נטענה. אפשר לדלג.</span>
        )}
        {advancedMetricsMode && (
          <RawValue>{`${latencyMs === null ? '–' : Math.round(latencyMs)} ms / ${targetMs} ms`}</RawValue>
        )}
      </div>

      {phase === 'compare' ? (
        <div className="flex flex-col gap-3">
          <div role="group" aria-label="להשוות לדגם" className="grid grid-cols-3 gap-2">
            <SecondaryButton className="px-2!" onClick={() => void play([replyAudioUrl])}>
              הדגם
            </SecondaryButton>
            <SecondaryButton
              className="px-2!"
              disabled={ownClip === null}
              onClick={() => ownClip && void play([ownClip])}
            >
              אני
            </SecondaryButton>
            <SecondaryButton
              className="px-2!"
              disabled={ownClip === null}
              onClick={() => ownClip && void play([replyAudioUrl, ownClip])}
            >
              ברצף
            </SecondaryButton>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <SecondaryButton data-own-feedback disabled={isBusy} onClick={() => answer(false)}>
              עוד לא
            </SecondaryButton>
            <PrimaryButton data-own-feedback disabled={isBusy} onClick={() => answer(true)}>
              אמרתי את זה
            </PrimaryButton>
          </div>
        </div>
      ) : phase === 'ready' ? (
        <div className="flex flex-col gap-3">
          <PrimaryButton
            disabled={isBusy}
            onClick={() => {
              const withVoice = recorder.problem === null
              onChooseInput(withVoice ? 'voice' : 'tap')
              void begin(withVoice)
            }}
          >
            {recorder.problem ? 'לענות בלי מיקרופון' : 'להתחיל, עם מיקרופון'}
          </PrimaryButton>
          <SecondaryButton
            disabled={isBusy}
            onClick={() => {
              const isRetry = recorder.problem !== null
              onChooseInput(isRetry ? 'voice' : 'tap')
              void begin(isRetry)
            }}
          >
            {recorder.problem ? 'לנסות שוב להקליט' : 'בלי מיקרופון, בהקשה'}
          </SecondaryButton>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            data-own-feedback
            // The press itself is timed, not the release.
            onPointerDown={() => void finish(performance.now())}
            onClick={() => void finish(performance.now())}
            className="touch-target pressable focus-ring min-h-28 rounded-2xl border-2 border-accent bg-surface text-lg font-semibold"
          >
            {hasFailed ? 'לדלג' : isVoice ? 'עניתי' : 'הקישו ברגע שאתם מתחילים לענות'}
          </button>
        </div>
      )}
    </section>
  )
}

/** One side of the exchange, with the root that the reply takes up from the call. */
function Line({
  text,
  glossL1,
  echoRoot,
  mode,
  isMain = false,
}: {
  text: string
  glossL1: string
  echoRoot: readonly string[]
  mode: ScaffoldMode
  isMain?: boolean
}) {
  const { transliterate } = useScaffold()
  const { targetDir, rubyAid = 'none' } = useActivePack()
  const sound = transliterate(text)
  const size = isMain ? 'text-3xl font-bold' : 'text-xl'
  return (
    <div>
      {mode === 'sound_only' && sound !== null ? (
        <Transliteration as="p" className={size}>
          {sound}
        </Transliteration>
      ) : (
        <p dir={targetDir}>
          {rubyAid === 'none' ? (
            <RootText text={text} rootLetters={echoRoot} className={size} />
          ) : (
            <TargetText className={size}>
              <AnnotatedText text={text} />
            </TargetText>
          )}
        </p>
      )}
      {mode === 'with_script' && sound !== null && (
        <Transliteration as="p" className="text-muted">
          {sound}
        </Transliteration>
      )}
      <p className="text-sm text-muted">{glossL1}</p>
    </div>
  )
}
