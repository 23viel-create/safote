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
import { useSessionResults } from '../session/SessionResults'
import { SpokenWords } from '../speaking/SpeakingCheck'
import { type SpeechVerdict, hasSpeech, judgeSpeech } from '../speaking/judgeSpeech'
import { COMPARE_GAP_MS, useRecognizeLang } from '../speaking/useSpeakingCheck'
import { ItemVerdict } from '../shared/ItemVerdict'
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
 * gets shorter with every reply that made it. A recorded reply is played after the model and
 * compared with it. Another reply may be just as right, so the learner has the last word.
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
  /** `undefined` until the reply was compared; `null` when it was not recorded. */
  const [verdict, setVerdict] = useState<SpeechVerdict | null>()
  const recognizeLang = useRecognizeLang()
  const { record, verify } = useSessionResults()
  // Fixed for the item, since the answer shortens the next target.
  const [targetMs] = useState(() => latencyTargetOf(patterns.find(({ id }) => id === patternId)!))
  const timesRef = useRef({ recordingAtMs: 0, dueAtMs: 0 })
  const isVoice = recorder.status === 'recording'
  const isVoiceRef = useRef(false)

  const begin = async (withVoice: boolean) => {
    if (withVoice) {
      if (!(await recorder.start(recognizeLang()))) return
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
    let judged: Promise<SpeechVerdict | null> = Promise.resolve(null)
    let own: Clip | null = null
    let isHeard = false
    if (isVoiceRef.current) {
      const recording = await recorder.stop()
      if (recording) {
        const fromMs = Math.max(0, dueAtMs - recordingAtMs)
        const onsetMs = findSpeechOnsetMs(recording.pcmSamples, recording.sampleRate, fromMs)
        setLatencyMs(onsetMs)
        own = {
          url: recording.url,
          startMs: Math.max(0, fromMs + (onsetMs ?? 0) - LEAD_IN_MS),
          endMs: recording.durationMs,
        }
        setOwnClip(own)
        const { pcmSamples, sampleRate } = recording
        // Only what came after the call, which the microphone may have heard too.
        const samples = pcmSamples.subarray(Math.round((fromMs / 1000) * sampleRate))
        isHeard = hasSpeech({ samples, sampleRate })
        const target = { text: reply, clip: replyAudioUrl }
        judged = judgeSpeech({ samples, sampleRate }, recording.transcripts, target, true)
      }
    } else if (repliedAtMs !== null) {
      setLatencyMs(Math.max(0, repliedAtMs - dueAtMs))
    }
    // Without a recording there is nothing to wait for.
    if (!own) setVerdict(null)
    await play(isHeard && own ? [replyAudioUrl, own] : [replyAudioUrl], undefined, COMPARE_GAP_MS)
    if (own) setVerdict(await judged)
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

  const isAccepted = verdict != null && verdict.kind !== 'silent' && verdict.kind !== 'heard' && verdict.isAccepted
  const answer = useCallback(
    (isCorrect: boolean) => {
      updatePattern(patternId, (current) =>
        applyCallResponse(current, { latencyMs, isCorrect }, new Date()),
      )
      record(isCorrect)
      if (isCorrect && isAccepted) verify()
      if (isCorrect) feedbackService.success()
      else feedbackService.miss()
      stopClips()
      onDone()
    },
    [updatePattern, patternId, latencyMs, stopClips, onDone, record, verify, isAccepted],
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
            {verdict && <ReplyVerdict verdict={verdict} />}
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
            <SecondaryButton
              className="px-2!"
              disabled={verdict === undefined}
              onClick={() => void play([replyAudioUrl])}
            >
              הדגם
            </SecondaryButton>
            <SecondaryButton
              className="px-2!"
              disabled={ownClip === null || verdict === undefined}
              onClick={() => ownClip && void play([ownClip])}
            >
              אני
            </SecondaryButton>
            <SecondaryButton
              className="px-2!"
              disabled={ownClip === null || verdict === undefined}
              onClick={() => ownClip && void play([replyAudioUrl, ownClip], undefined, COMPARE_GAP_MS)}
            >
              ברצף
            </SecondaryButton>
          </div>
          {verdict?.kind === 'silent' ? (
            <PrimaryButton data-own-feedback onClick={() => answer(false)}>
              להמשיך
            </PrimaryButton>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <SecondaryButton
                data-own-feedback
                disabled={isBusy || verdict === undefined}
                onClick={() => answer(false)}
              >
                עוד לא
              </SecondaryButton>
              <PrimaryButton
                data-own-feedback
                className="px-2!"
                disabled={isBusy || verdict === undefined}
                onClick={() => answer(true)}
              >
                {verdict == null || verdict.kind === 'heard'
                  ? 'אמרתי את זה'
                  : !verdict.isAccepted
                    ? 'הזיהוי שגה — אמרתי נכון'
                    : verdict.kind === 'rhythm'
                      ? 'הגייה תואמת'
                      : 'להמשיך'}
              </PrimaryButton>
            </div>
          )}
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

/** What the comparison of the reply with the model found. */
function ReplyVerdict({ verdict }: { verdict: SpeechVerdict }) {
  if (verdict.kind === 'heard') return null
  if (verdict.kind === 'silent') {
    return <ItemVerdict isCorrect={false} isBrief title="לא נשמע דיבור ברור" />
  }
  return (
    <div className="flex flex-col gap-1">
      <ItemVerdict
        isCorrect={verdict.isAccepted}
        title={
          !verdict.isAccepted
            ? 'לא דומה מספיק לדגם'
            : verdict.kind === 'words'
              ? 'התקבל'
              : 'הקצב והאורך תואמים'
        }
      >
        {verdict.kind === 'rhythm' && (
          <p data-local-check className="text-xs text-muted">
            בדיקה מקומית (אופליין)
          </p>
        )}
      </ItemVerdict>
      {verdict.kind === 'words' && <SpokenWords words={verdict.words} />}
    </div>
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
