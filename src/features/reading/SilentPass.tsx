import { useEffect, useMemo, useRef, useState } from 'react'
import { PrimaryButton } from '../../components/buttons'
import { buildPacerTimeline, findActivePhrase } from '../../engine/reading'
import type { ReadingPassage } from '../../engine/types'
import { PASS_RATES } from './AudioPass'
import { PassageText } from './PassageText'
import { StudioControls } from './StudioControls'

/** Finishing sooner than this share of the pacer's time means skipping, not reading. */
const MIN_READING_SHARE = 1 / 3

interface SilentPassProps {
  passage: ReadingPassage
  /** `null` when the passage cannot have been read in the time taken. */
  onFinish: (elapsedMs: number | null) => void
}

/** Silent reading along a gentle pacer that keeps the rhythm of the pass before it. */
export function SilentPass({ passage, onFinish }: SilentPassProps) {
  const timeline = useMemo(() => buildPacerTimeline(passage.phrases, PASS_RATES[2]), [passage])
  const [isRunning, setIsRunning] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const startedAtRef = useRef(0)

  useEffect(() => {
    if (!isRunning) return
    startedAtRef.current = performance.now()
    let frame = 0
    const tick = () => {
      setActiveIndex(findActivePhrase(timeline, performance.now() - startedAtRef.current))
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [isRunning, timeline])

  const finish = () => {
    const elapsedMs = performance.now() - startedAtRef.current
    const last = timeline.at(-1)
    const pacerMs = last ? last.startMs + last.durationMs : 0
    onFinish(elapsedMs >= pacerMs * MIN_READING_SHARE ? elapsedMs : null)
  }

  return (
    <>
      <PassageText
        passage={passage}
        pass={3}
        activeIndex={activeIndex}
        pacerDurationMs={timeline[activeIndex]?.durationMs}
      />
      <StudioControls>
        {isRunning ? (
          <PrimaryButton onClick={finish}>סיימתי לקרוא</PrimaryButton>
        ) : (
          <PrimaryButton onClick={() => setIsRunning(true)}>להתחיל לקרוא</PrimaryButton>
        )}
      </StudioControls>
    </>
  )
}
