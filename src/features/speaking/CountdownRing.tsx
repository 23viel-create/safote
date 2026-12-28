const RADIUS = 54
const LENGTH = 2 * Math.PI * RADIUS

const formatClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

interface CountdownRingProps {
  remainingSec: number
  totalSec: number
  isRunning: boolean
}

/** Time left, as a number and as a ring that runs down. */
export function CountdownRing({ remainingSec, totalSec, isRunning }: CountdownRingProps) {
  return (
    <div className="relative mx-auto size-40 shrink-0">
      <svg viewBox="0 0 120 120" aria-hidden="true" className="size-full -rotate-90">
        <circle cx={60} cy={60} r={RADIUS} fill="none" strokeWidth={5} className="stroke-line" />
        <circle
          cx={60}
          cy={60}
          r={RADIUS}
          fill="none"
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - remainingSec / totalSec)}
          className={`transition-[stroke-dashoffset] duration-200 ease-linear ${isRunning ? 'stroke-accent' : 'stroke-edge'}`}
        />
      </svg>
      <p
        role="timer"
        className="absolute inset-0 grid place-items-center text-4xl font-light tabular-nums"
      >
        <bdi>{formatClock(Math.ceil(remainingSec))}</bdi>
      </p>
    </div>
  )
}
