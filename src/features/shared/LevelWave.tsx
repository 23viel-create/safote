import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from './reducedMotion'
import type { Recorder } from './useRecorder'

const BAR_COUNT = 36
/** Silence stays visible as a dotted line. */
const MIN_SCALE = 0.08

/** The last two seconds of microphone level, newest at the end. Shows that you are heard. */
export function LevelWave({ recorder }: { recorder: Recorder }) {
  const { status, subscribeToLevel } = recorder
  const barsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bars = [...(barsRef.current?.children ?? [])] as HTMLElement[]
    const levels = bars.map(() => 0)
    const isStill = prefersReducedMotion()
    const draw = () =>
      bars.forEach((bar, i) => {
        // Without motion it becomes a plain meter that fills up instead of a moving wave.
        const level = isStill ? Number(i < levels.at(-1)! * BAR_COUNT) * 0.5 : levels[i]!
        bar.style.transform = `scaleY(${Math.max(MIN_SCALE, level)})`
      })
    draw()
    if (status !== 'recording') return
    return subscribeToLevel((level01) => {
      levels.shift()
      levels.push(level01)
      draw()
    })
  }, [status, subscribeToLevel])

  return (
    <div
      ref={barsRef}
      dir="ltr"
      aria-hidden="true"
      className="mx-auto flex h-12 w-full max-w-72 items-center justify-between"
    >
      {Array.from({ length: BAR_COUNT }, (_, i) => (
        <span
          key={i}
          className={`h-full w-1 rounded-full ${status === 'recording' ? 'bg-accent' : 'bg-line'}`}
        />
      ))}
    </div>
  )
}
