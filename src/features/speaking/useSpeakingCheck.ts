import { useCallback, useEffect, useRef, useState } from 'react'
import { useLanguageInfo } from '../../components/useLanguageInfo'
import { feedbackService, speechToTextService } from '../../platform'
import { usePreferences } from '../settings/PreferencesContext'
import { useClipPlayer } from '../shared/useClipPlayer'
import { useRecorder } from '../shared/useRecorder'
import { type SpeakingTarget, type SpeechVerdict, hasSpeech, judgeSpeech } from './judgeSpeech'

/** Between the speaker and the learner, so that the ear keeps them apart. */
export const COMPARE_GAP_MS = 400

/**
 * Some phones give the microphone to the recorder or to the recognizer, but not to both. After
 * this many silent attempts the next one goes without the recognizer.
 */
const SILENT_BEFORE_LOCAL = 2

/** Whether the words may be checked with the recognizer of the browser right now, and how. */
export function useRecognizeLang(): () => string | undefined {
  const { speechRecognitionLang } = useLanguageInfo()
  const { isSpeechCheckOnline } = usePreferences()
  return () =>
    isSpeechCheckOnline && speechToTextService.isAvailable() ? speechRecognitionLang : undefined
}

export type SpeakingPhase =
  | { name: 'idle' }
  /** The comparison is played; `verdict` follows it. */
  | { name: 'comparing' }
  | { name: 'verdict'; verdict: SpeechVerdict | null }

/**
 * One sentence said aloud: recorded, checked for speech, played after the speaker, and then
 * judged. The verdict never comes before the comparison has been heard.
 */
export function useSpeakingCheck(target: SpeakingTarget, maxRecordingMs: number) {
  const recorder = useRecorder()
  const { play, stop: stopClips, playingUrl, hasFailed } = useClipPlayer()
  const recognizeLang = useRecognizeLang()
  const [phase, setPhase] = useState<SpeakingPhase>({ name: 'idle' })
  const [ownUrl, setOwnUrl] = useState<string | null>(null)
  const silentCountRef = useRef(0)
  /** An attempt along with the speaker is practice: the microphone hears both. */
  const isTogetherRef = useRef(false)
  const isMountedRef = useRef(true)
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  const isRecording = recorder.status === 'recording'

  const record = async (isTogether = false) => {
    stopClips()
    setPhase({ name: 'idle' })
    isTogetherRef.current = isTogether
    const isLocal = isTogether || silentCountRef.current >= SILENT_BEFORE_LOCAL
    if (!(await recorder.start(isLocal ? undefined : recognizeLang()))) return
    if (isTogether) void play([target.clip])
  }

  const finish = async () => {
    stopClips()
    const recording = await recorder.stop()
    if (!recording) return
    const sound = { samples: recording.pcmSamples, sampleRate: recording.sampleRate }
    if (!hasSpeech(sound)) {
      silentCountRef.current++
      setOwnUrl(null)
      feedbackService.miss()
      setPhase({ name: 'verdict', verdict: { kind: 'silent' } })
      return
    }
    silentCountRef.current = 0
    setOwnUrl(recording.url)
    setPhase({ name: 'comparing' })
    const judged = isTogetherRef.current
      ? Promise.resolve(null)
      : judgeSpeech(sound, recording.transcripts, target)
    await play([target.clip, recording.url], undefined, COMPARE_GAP_MS)
    const verdict = await judged
    if (!isMountedRef.current) return
    if (verdict && verdict.kind !== 'silent') {
      if (verdict.isAccepted) feedbackService.success()
      else feedbackService.miss()
    }
    setPhase({ name: 'verdict', verdict })
  }
  const finishRef = useRef(finish)
  useEffect(() => {
    finishRef.current = finish
  })
  // A forgotten recording ends by itself.
  useEffect(() => {
    if (!isRecording) return
    const timer = setTimeout(() => void finishRef.current(), maxRecordingMs)
    return () => clearTimeout(timer)
  }, [isRecording, maxRecordingMs])

  const { clip } = target
  const playModel = useCallback(() => void play([clip]), [play, clip])
  const playOwn = useCallback(() => {
    if (ownUrl) void play([ownUrl])
  }, [play, ownUrl])

  return {
    recorder,
    phase,
    isRecording,
    isBusy: recorder.status === 'starting' || recorder.status === 'processing',
    /** Who is heard right now. */
    playing: playingUrl === null ? null : playingUrl === ownUrl ? ('own' as const) : ('model' as const),
    hasFailed,
    hasOwn: ownUrl !== null,
    /** The words may go to the service of the browser. */
    isOnlineCheck: recognizeLang() !== undefined,
    record,
    finish,
    stopClips,
    playModel,
    playOwn,
  }
}
