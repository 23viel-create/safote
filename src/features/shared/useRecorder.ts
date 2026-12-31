import { useCallback, useEffect, useRef, useState } from 'react'
import {
  type AudioRecording,
  RecorderError,
  type RecorderErrorCode,
  audioRecorderService,
  feedbackService,
} from '../../platform'

export type RecorderStatus = 'idle' | 'starting' | 'recording' | 'processing'

export interface RecorderProblem {
  kind: 'denied' | 'unavailable' | 'failed'
  /** Technical, for Advanced Mode. */
  code: RecorderErrorCode | 'unknown'
}

function problemOf(error: unknown): RecorderProblem {
  const code = error instanceof RecorderError ? error.code : 'unknown'
  if (code === 'permission_denied') return { kind: 'denied', code }
  if (code === 'no_microphone') return { kind: 'unavailable', code }
  return { kind: 'failed', code }
}

/** Recordings stay playable, and only in memory, until the component unmounts. */
export function useRecorder() {
  const [status, setStatus] = useState<RecorderStatus>('idle')
  const [problem, setProblem] = useState<RecorderProblem | null>(null)
  const levelListenersRef = useRef(new Set<(level01: number) => void>())

  useEffect(
    () => () => {
      feedbackService.setPaused(false)
      void audioRecorderService.dispose()
    },
    [],
  )

  /**
   * @param recognizeLang Also asks the recognizer of the browser for the words.
   * @returns Whether recording has begun; otherwise `problem` says why not.
   */
  const start = useCallback(async (recognizeLang?: string): Promise<boolean> => {
    setProblem(null)
    setStatus('starting')
    feedbackService.setPaused(true)
    try {
      await audioRecorderService.start({
        onLevel: (level01) => levelListenersRef.current.forEach((listener) => listener(level01)),
        ...(recognizeLang && { recognizeLang }),
      })
      setStatus('recording')
      return true
    } catch (error) {
      setProblem(problemOf(error))
      setStatus('idle')
      feedbackService.setPaused(false)
      return false
    }
  }, [])

  const stop = useCallback(async (): Promise<AudioRecording | null> => {
    setStatus('processing')
    try {
      return await audioRecorderService.stop()
    } catch (error) {
      setProblem(problemOf(error))
      return null
    } finally {
      feedbackService.setPaused(false)
      setStatus('idle')
    }
  }, [])

  /** Live loudness while recording. Not state, so the screen does not re-render with it. */
  const subscribeToLevel = useCallback((listener: (level01: number) => void) => {
    const listeners = levelListenersRef.current
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }, [])

  return { status, problem, start, stop, subscribeToLevel }
}

export type Recorder = ReturnType<typeof useRecorder>
