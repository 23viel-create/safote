import { type ReactNode, useCallback, useEffect, useState } from 'react'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { Icon } from '../../components/icons'
import { findActivePhrase } from '../../engine/reading'
import type { ReadingPassage } from '../../engine/types'
import { audioPlaybackService } from '../../platform'
import { PassageText } from './PassageText'
import { useMinimumTime } from './useMinimumTime'
import { minPassMs } from '../../engine/storyChecks'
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

  const lengthMs = (passage.phrases.at(-1)?.endMs ?? 0) / PASS_RATES[pass]
  const canFinish = useMinimumTime(minPassMs(lengthMs))

  const pause = async () => {
    await audioPlaybackService.pause()
    setStatus('ready')
  }

  const finish = async () => {
    await audioPlaybackService.stop()
    setStatus('ended')
  }

  return (
    <>
      <PassageText passage={passage} pass={pass} activeIndex={activeIndex} marksSentence />
      <StudioControls>
        {status === 'failed' && (
          <p className="text-sm text-warn">ההקלטה לא נטענה. אפשר לעבור למעבר הבא.</p>
        )}
        {status === 'ended' || status === 'failed' ? (
          endActions
        ) : (
          <>
          <div className="flex gap-3">
            {status === 'playing' ? (
              <PrimaryButton
                aria-label="להשהות"
                title="להשהות"
                className="grid w-20 place-items-center"
                onClick={() => void pause()}
              >
                <Icon name="pause" />
              </PrimaryButton>
            ) : (
              <PrimaryButton
                aria-label={activeIndex >= 0 ? 'להמשיך' : 'להתחיל'}
                title={activeIndex >= 0 ? 'להמשיך' : 'להתחיל'}
                className="grid w-20 place-items-center"
                disabled={status === 'loading'}
                onClick={() => void start()}
              >
                <Icon name="play" />
              </PrimaryButton>
            )}
            <SecondaryButton
              className="flex-1"
              disabled={!canFinish}
              onClick={() => void finish()}
            >
              סיימתי מעבר
            </SecondaryButton>
          </div>
          <p className={`text-center text-xs text-muted ${canFinish ? 'invisible' : ''}`}>
            אפשר לסיים את המעבר אחרי שקראתם חלק ממנו.
          </p>
          </>
        )}
      </StudioControls>
    </>
  )
}
