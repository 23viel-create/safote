import { type CSSProperties, type PointerEvent, type ReactNode, useRef, useState } from 'react'
import { PlayingBars } from '../../components/PlayingBars'
import { TargetText } from '../../components/TargetText'
import { type SwipeSide, swipeSide } from './swipe'

interface WordStageProps {
  word: ReactNode
  isVisible: boolean
  /** The word is heard instead of read; true while it plays. */
  isPlaying?: boolean
  /** Set once an answer was given: the word leaves towards this side. */
  exitSide?: SwipeSide | null
  /** Enables swiping. Called the moment the drag commits, not when the finger lifts. */
  onSwipe?: (side: SwipeSide) => void
  /** Replaces the word after it has left. */
  children?: ReactNode
}

/** A card of fixed height that flashes one word, so nothing around it ever moves. */
export function WordStage({
  word,
  isVisible,
  isPlaying,
  exitSide = null,
  onSwipe,
  children,
}: WordStageProps) {
  const originRef = useRef<{ x: number; y: number; atMs: number } | null>(null)
  const [dragPx, setDragPx] = useState(0)
  const isExiting = exitSide !== null

  const endDrag = () => {
    originRef.current = null
    setDragPx(0)
  }

  const beginDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!onSwipe || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    originRef.current = { x: event.clientX, y: event.clientY, atMs: performance.now() }
  }

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const origin = originRef.current
    if (!origin || !onSwipe) return
    const dx = event.clientX - origin.x
    const side = swipeSide(dx, event.clientY - origin.y, performance.now() - origin.atMs)
    if (side === null) return setDragPx(dx)
    // First of all, because the answer is timed inside.
    onSwipe(side)
    originRef.current = null
  }

  return (
    <div
      onPointerDown={beginDrag}
      onPointerMove={drag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className="grid h-44 shrink-0 touch-pan-y place-items-center overflow-hidden rounded-2xl border border-line bg-surface px-4 text-center select-none *:col-start-1 *:row-start-1"
    >
      {isPlaying !== undefined && !isExiting && (
        <div style={{ transform: `translateX(${dragPx}px)` }}>
          <PlayingBars isPlaying={isPlaying} className="h-12" />
        </div>
      )}
      {isPlaying === undefined && !isVisible && !isExiting && (
        <span aria-hidden="true" className="h-0.5 w-12 rounded bg-line" />
      )}
      {isPlaying === undefined && (isVisible || isExiting) && (
        // The outer element follows the finger and the inner one leaves from there.
        <div style={{ transform: `translateX(${dragPx}px)` }}>
          <div
            style={{ '--slide-to': exitSide ?? 0 } as CSSProperties}
            className={isExiting ? 'slide-out' : ''}
          >
            <TargetText as="p" className="text-4xl font-bold">
              {word}
            </TargetText>
          </div>
        </div>
      )}
      {isExiting && children && (
        <div className="animate-enter max-w-full [animation-delay:120ms]">{children}</div>
      )}
    </div>
  )
}
