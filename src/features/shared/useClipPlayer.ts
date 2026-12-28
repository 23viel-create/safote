import { useCallback, useEffect, useState } from 'react'
import { audioPlaybackService } from '../../platform'

/** A whole audio file, or one part of it. */
export type Clip = string | { url: string; startMs: number; endMs: number }

/** Identifies the latest request; an older one stops as soon as it notices. */
let currentRun = 0

function waitForEnd(): Promise<void> {
  return new Promise((resolve) => {
    const unsubscribe = audioPlaybackService.subscribeToEnd(() => {
      unsubscribe()
      resolve()
    })
  })
}

/** Plays short clips in sequence at normal speed. A new request replaces the current one. */
export function useClipPlayer() {
  /** The browser blocked playback (no user gesture yet) or the file could not be loaded. */
  const [hasFailed, setHasFailed] = useState(false)

  const stop = useCallback(() => {
    currentRun++
    void audioPlaybackService.stop()
  }, [])

  useEffect(() => stop, [stop])

  /**
   * @param onStart Called when the first clip becomes audible.
   * @returns Whether every clip played to its end without being replaced or stopped.
   */
  const play = useCallback(async (clips: readonly Clip[], onStart?: () => void) => {
    const run = ++currentRun
    setHasFailed(false)
    try {
      await audioPlaybackService.setPlaybackRate(1)
      for (const [i, clip] of clips.entries()) {
        await audioPlaybackService.load(typeof clip === 'string' ? clip : clip.url)
        if (run !== currentRun) return false
        const ended = waitForEnd()
        await (typeof clip === 'string'
          ? audioPlaybackService.play()
          : audioPlaybackService.playSegment(clip.startMs, clip.endMs))
        if (i === 0) onStart?.()
        await ended
        if (run !== currentRun) return false
      }
      return true
    } catch {
      if (run === currentRun) setHasFailed(true)
      return false
    }
  }, [])

  return { play, stop, hasFailed }
}
