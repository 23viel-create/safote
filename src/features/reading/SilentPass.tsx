import { useEffect, useMemo, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton } from '../../components/buttons'
import { Icon } from '../../components/icons'
import { buildPacerTimeline, isPlausibleReading, pacerRate } from '../../engine/reading'
import type { ReadingPassage } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { useMinimumTime } from './useMinimumTime'
import { minPassMs } from '../../engine/storyChecks'
import { speedUnitText } from '../shared/speedUnitText'
import { PassageText } from './PassageText'
import { StudioControls } from './StudioControls'

interface SilentPassProps {
  passage: ReadingPassage
  /** `null` when the passage cannot have been read in the time taken. */
  onFinish: (elapsedMs: number | null) => void
}

/** Silent reading along a gentle pacer that keeps the rhythm of the recording. */
export function SilentPass({ passage, onFinish }: SilentPassProps) {
  const pack = useActivePack()
  const { pacerSpeed: range, readingSpeedUnit } = pack
  const { pacerSpeed, setPacerSpeed } = useLearner()
  const timeline = useMemo(() => buildPacerTimeline(passage.phrases), [passage])
  const [isRunning, setIsRunning] = useState(false)
  /** The phrase under the pacer. Its duration is fixed on arrival, so the line never jumps. */
  const [paced, setPaced] = useState<{ index: number; durationMs: number } | null>(null)
  const speedRef = useRef(pacerSpeed)
  const startedAtRef = useRef(0)
  const unitName = speedUnitText(readingSpeedUnit)

  const { unitCount } = passage
  useEffect(() => {
    if (!isRunning) return
    let timer = 0
    const moveTo = (index: number) => {
      const phrase = timeline[index]
      if (!phrase) {
        setPaced(null)
        return
      }
      const durationMs = phrase.durationMs / pacerRate(timeline, unitCount, speedRef.current)
      setPaced({ index, durationMs })
      timer = window.setTimeout(() => moveTo(index + 1), durationMs)
    }
    startedAtRef.current = performance.now()
    moveTo(0)
    return () => clearTimeout(timer)
  }, [isRunning, timeline, unitCount])

  const changeSpeed = (speed: number) => {
    speedRef.current = speed
    setPacerSpeed(speed)
  }

  // Even the fastest pacer takes this long, so an earlier press is a skip.
  const canFinish = useMinimumTime(isRunning ? minPassMs((unitCount / range.max) * 60_000) : null)

  const finish = () => {
    const elapsedMs = performance.now() - startedAtRef.current
    onFinish(isPlausibleReading(unitCount, elapsedMs, pack) ? elapsedMs : null)
  }

  return (
    <>
      <PassageText
        passage={passage}
        pass={3}
        activeIndex={paced?.index ?? -1}
        pacerDurationMs={paced?.durationMs}
      />
      <StudioControls>
        <label className="block text-sm">
          <span className="flex justify-between gap-3">
            <span className="flex items-center gap-1.5">
              <Icon name="speed" className="size-5 text-muted" />
              קצב הקו
            </span>
            <output className="text-muted">
              {pacerSpeed} {unitName}
            </output>
          </span>
          <input
            type="range"
            min={range.min}
            max={range.max}
            step={range.step}
            value={pacerSpeed}
            aria-valuetext={`${pacerSpeed} ${unitName}`}
            onChange={(event) => changeSpeed(event.target.valueAsNumber)}
            className="h-10 w-full accent-(--accent)"
          />
        </label>
        {isRunning ? (
          <PrimaryButton disabled={!canFinish} onClick={finish}>
            סיימתי מעבר
          </PrimaryButton>
        ) : (
          <PrimaryButton onClick={() => setIsRunning(true)}>להתחיל לקרוא</PrimaryButton>
        )}
      </StudioControls>
    </>
  )
}
