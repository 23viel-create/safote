import { useEffect, useMemo, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton } from '../../components/buttons'
import { buildPacerTimeline, pacerRate } from '../../engine/reading'
import type { ReadingPassage } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { PassageText } from './PassageText'
import { StudioControls } from './StudioControls'

/** Anything this many times faster than the fastest pacer is skipping, not reading. */
const MAX_PLAUSIBLE_FACTOR = 2.5

interface SilentPassProps {
  passage: ReadingPassage
  /** `null` when the passage cannot have been read in the time taken. */
  onFinish: (elapsedMs: number | null) => void
}

/** Silent reading along a gentle pacer that keeps the rhythm of the recording. */
export function SilentPass({ passage, onFinish }: SilentPassProps) {
  const { pacerSpeed: range, readingSpeedUnit } = useActivePack()
  const { pacerSpeed, setPacerSpeed } = useLearner()
  const timeline = useMemo(() => buildPacerTimeline(passage.phrases), [passage])
  const [isRunning, setIsRunning] = useState(false)
  /** The phrase under the pacer. Its duration is fixed on arrival, so the line never jumps. */
  const [paced, setPaced] = useState<{ index: number; durationMs: number } | null>(null)
  const speedRef = useRef(pacerSpeed)
  const startedAtRef = useRef(0)
  const unitName = readingSpeedUnit === 'wpm' ? 'מילים' : 'תווים'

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

  const finish = () => {
    const elapsedMs = performance.now() - startedAtRef.current
    const speed = unitCount / (elapsedMs / 60_000)
    onFinish(speed <= range.max * MAX_PLAUSIBLE_FACTOR ? elapsedMs : null)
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
            קצב הקו
            <output className="text-muted">
              {pacerSpeed} {unitName} לדקה
            </output>
          </span>
          <input
            type="range"
            min={range.min}
            max={range.max}
            step={range.step}
            value={pacerSpeed}
            aria-valuetext={`${pacerSpeed} ${unitName} לדקה`}
            onChange={(event) => changeSpeed(event.target.valueAsNumber)}
            className="h-10 w-full accent-accent"
          />
        </label>
        {isRunning ? (
          <PrimaryButton onClick={finish}>סיימתי לקרוא</PrimaryButton>
        ) : (
          <PrimaryButton onClick={() => setIsRunning(true)}>להתחיל לקרוא</PrimaryButton>
        )}
      </StudioControls>
    </>
  )
}
