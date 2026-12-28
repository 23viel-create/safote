import { type ReactNode, useCallback, useEffect, useState } from 'react'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { findActivePhrase } from '../../engine/reading'
import type { ReadingPassage } from '../../engine/types'
import { audioPlaybackService } from '../../platform'
import { PassageText } from './PassageText'
import { StudioControls } from './StudioControls'

export const PASS_RATES = { 1: 1, 2: 1.12 } as const

type Status = 'loading' | 'ready' | 'playing' | 'ended' | 'failed'

interface AudioPassProps {
  passage: ReadingPassage
  pass: 1 | 2
  /** Start as soon as the audio is ready, when the learner has just asked for this pass. */
  autoStart: boolean
  /** Actions offered once the pass is over. */
  endActions: ReactNode
}

export function AudioPass({ passage, pass, autoStart, endActions }: AudioPassProps) {
  const [status, setStatus] = useState<Status>('loading')
  const [activeIndex, setActiveIndex] = useState(-1)

  const start = useCallback(async () => {
    try {
      await audioPlaybackService.play()
      setStatus('playing')
    } catch {
      // Autoplay was refused; the play button provides the gesture the browser wants.
      setStatus('ready')
    }
  }, [])

  useEffect(() => {
    let active = true
    const unsubscribeTime = audioPlaybackService.subscribeToCurrentTime((timeMs) =>
      setActiveIndex(findActivePhrase(passage.phrases, timeMs)),
    )
    const unsubscribeEnd = audioPlaybackService.subscribeToEnd(() => {
      setStatus('ended')
      setActiveIndex(-1)
    })
    void (async () => {
      try {
        await audioPlaybackService.setPlaybackRate(PASS_RATES[pass])
        await audioPlaybackService.load(passage.audioUrl)
        if (!active) return
        setStatus('ready')
        if (autoStart) await start()
      } catch {
        if (active) setStatus('failed')
      }
    })()
    return () => {
      active = false
      unsubscribeTime()
      unsubscribeEnd()
      void audioPlaybackService.stop()
    }
  }, [passage, pass, autoStart, start])

  const pause = async () => {
    await audioPlaybackService.pause()
    setStatus('ready')
  }

  const skip = async () => {
    await audioPlaybackService.stop()
    setStatus('ended')
  }

  return (
    <>
      <PassageText passage={passage} pass={pass} activeIndex={activeIndex} />
      <StudioControls>
        {status === 'failed' && (
          <p className="text-sm text-alert">ההקלטה לא נטענה. אפשר להמשיך לסבב הבא.</p>
        )}
        {status === 'ended' || status === 'failed' ? (
          endActions
        ) : (
          <div className="flex gap-3">
            {status === 'playing' ? (
              <PrimaryButton className="flex-1" onClick={() => void pause()}>
                להשהות
              </PrimaryButton>
            ) : (
              <PrimaryButton
                className="flex-1"
                disabled={status === 'loading'}
                onClick={() => void start()}
              >
                {activeIndex >= 0 ? 'להמשיך' : 'להתחיל'}
              </PrimaryButton>
            )}
            {activeIndex >= 0 && (
              <SecondaryButton onClick={() => void skip()}>לדלג</SecondaryButton>
            )}
          </div>
        )}
      </StudioControls>
    </>
  )
}
