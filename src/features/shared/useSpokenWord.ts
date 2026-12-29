import { useCallback, useEffect, useRef, useState } from 'react'
import { useLearner } from '../learner/LearnerContext'
import { useClipPlayer } from './useClipPlayer'

/** Plays a word at once, and knows when it had been said in full. */
export function useSpokenWord(audioUrl: string | null, delayMs = 0) {
  const { seed } = useLearner()
  const { play, playingUrl, hasFailed } = useClipPlayer()
  const [hasHeard, setHasHeard] = useState(false)
  /** `performance.now()` time at which the last sound of the word was played. */
  const spokenAtRef = useRef(0)

  const playWord = useCallback(() => {
    if (audioUrl === null) return
    void play([audioUrl], () => {
      spokenAtRef.current = performance.now() + (seed.clipInfo?.(audioUrl)?.speechEndMs ?? 0)
      setHasHeard(true)
    })
  }, [audioUrl, play, seed])

  useEffect(() => {
    const timer = setTimeout(playWord, delayMs)
    return () => clearTimeout(timer)
  }, [playWord, delayMs])

  return { playWord, spokenAtRef, hasHeard, hasFailed, isPlaying: playingUrl !== null }
}
