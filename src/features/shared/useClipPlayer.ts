import { useCallback, useEffect, useState } from 'react'
import { audioPlaybackService } from '../../platform'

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

  useEffect(
    () => () => {
      currentRun++
      void audioPlaybackService.stop()
    },
    [],
  )

  /** @param onStart Called when the first clip becomes audible. */
  const play = useCallback(async (urls: readonly string[], onStart?: () => void) => {
    const run = ++currentRun
    setHasFailed(false)
    try {
      await audioPlaybackService.setPlaybackRate(1)
      for (const [i, url] of urls.entries()) {
        await audioPlaybackService.load(url)
        if (run !== currentRun) return
        const ended = waitForEnd()
        await audioPlaybackService.play()
        if (i === 0) onStart?.()
        await ended
        if (run !== currentRun) return
      }
    } catch {
      if (run === currentRun) setHasFailed(true)
    }
  }, [])

  return { play, hasFailed }
}
