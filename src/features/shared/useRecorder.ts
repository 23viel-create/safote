import { useCallback, useEffect, useRef, useState } from 'react'
import { type AudioRecording, audioRecorderService, feedbackService } from '../../platform'

export type RecorderStatus = 'idle' | 'starting' | 'recording' | 'processing'
export type RecorderProblem = 'denied' | 'unavailable' | 'failed'

/** Recordings stay playable, and only in memory, until the component unmounts. */
export function useRecorder() {
  const [status, setStatus] = useState<RecorderStatus>('idle')
  const [problem, setProblem] = useState<RecorderProblem | null>(null)
  const isPermittedRef = useRef(false)
  const levelListenersRef = useRef(new Set<(level01: number) => void>())

  useEffect(
    () => () => {
      feedbackService.setPaused(false)
      void audioRecorderService.dispose()
    },
    [],
  )

  /** Returns whether recording has begun; otherwise `problem` says why not. */
  const start = useCallback(async (): Promise<boolean> => {
    setProblem(null)
    setStatus('starting')
    feedbackService.setPaused(true)
    try {
      if (!isPermittedRef.current) {
        const permission = await audioRecorderService.requestPermission()
        if (permission !== 'granted') {
          setProblem(permission)
          setStatus('idle')
          feedbackService.setPaused(false)
          return false
        }
        isPermittedRef.current = true
      }
      await audioRecorderService.start({
        onLevel: (level01) => levelListenersRef.current.forEach((listener) => listener(level01)),
      })
      setStatus('recording')
      return true
    } catch {
      // The permission may have been withdrawn, so ask again next time.
      isPermittedRef.current = false
      setProblem('failed')
      setStatus('idle')
      feedbackService.setPaused(false)
      return false
    }
  }, [])

  const stop = useCallback(async (): Promise<AudioRecording | null> => {
    setStatus('processing')
    try {
      return await audioRecorderService.stop()
    } catch {
      setProblem('failed')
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
