import { useEffect, useRef, useState } from 'react'

const READY_MS = 800
const FLASH_MS = 300

export type FlashPhase = 'ready' | 'flash' | 'masked'

/** Shows a word for 300 ms after a short pause, and again whenever `showing` changes. */
export function useWordFlash(showing: unknown, readyMs = READY_MS, isOff = false) {
  const [phase, setPhase] = useState<FlashPhase>('ready')
  /** `performance.now()` time at which the word became visible. */
  const shownAtRef = useRef(0)

  useEffect(() => {
    setPhase('ready')
    if (isOff) return
    const timer = setTimeout(() => setPhase('flash'), readyMs)
    return () => clearTimeout(timer)
  }, [showing, readyMs, isOff])

  useEffect(() => {
    if (phase !== 'flash') return
    // Runs right before the paint that makes the word visible.
    const frame = requestAnimationFrame((time) => {
      shownAtRef.current = time
    })
    const timer = setTimeout(() => setPhase('masked'), FLASH_MS)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [phase])

  return { phase, shownAtRef }
}
