/** Distance that commits a slow drag. */
export const COMMIT_PX = 56
/** A flick commits earlier than a slow drag. */
const FLICK_PX = 24
const FLICK_PX_PER_MS = 0.5

/** −1 is left and 1 is right, on the screen, whatever the language direction. */
export type SwipeSide = -1 | 1

/** The side a drag has committed to, or `null` while it is short or mostly vertical. */
export function swipeSide(dx: number, dy: number, elapsedMs: number): SwipeSide | null {
  const distance = Math.abs(dx)
  if (distance <= Math.abs(dy) * 1.5) return null
  const isFlick = distance >= FLICK_PX && distance / Math.max(elapsedMs, 1) >= FLICK_PX_PER_MS
  return distance >= COMMIT_PX || isFlick ? (dx < 0 ? -1 : 1) : null
}
