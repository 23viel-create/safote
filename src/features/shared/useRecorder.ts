import { useCallback, useEffect, useRef, useState } from 'react'
import { type AudioRecording, audioRecorderService } from '../../platform'

export type RecorderStatus = 'idle' | 'starting' | 'recording' | 'processing'
export type RecorderProblem = 'denied' | 'unavailable' | 'failed'

/** Recordings stay playable, and only in memory, until the component unmounts. */
export function useRecorder() {
  const [status, setStatus] = useState<RecorderStatus>('idle')
  const [problem, setProblem] = useState<RecorderProblem | null>(null)
  const isPermittedRef = useRef(false)

  useEffect(
    () => () => {
      void audioRecorderService.dispose()
    },
    [],
  )

  /** Returns whether recording has begun; otherwise `problem` says why not. */
  const start = useCallback(async (): Promise<boolean> => {
    setProblem(null)
    setStatus('starting')
    try {
      if (!isPermittedRef.current) {
        const permission = await audioRecorderService.requestPermission()
        if (permission !== 'granted') {
          setProblem(permission)
          setStatus('idle')
          return false
        }
        isPermittedRef.current = true
      }
      await audioRecorderService.start()
      setStatus('recording')
      return true
    } catch {
      // The permission may have been withdrawn, so ask again next time.
      isPermittedRef.current = false
      setProblem('failed')
      setStatus('idle')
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
      setStatus('idle')
    }
  }, [])

  return { status, problem, start, stop }
}

export type Recorder = ReturnType<typeof useRecorder>
