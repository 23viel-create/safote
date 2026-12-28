import type { SpeechSegment } from '../../engine/vad'

export interface TimelineBar {
  kind: 'speech' | 'hesitation'
  x: number
  width: number
}

/** Quarter-second pauses must not vanish at phone width. */
export const MIN_BAR_WIDTH = 1.5

/** Bars on a scale of `scaleSec` over `width`. Boundary pauses stay empty. */
export function layoutTimeline(
  segments: readonly SpeechSegment[],
  scaleSec: number,
  width: number,
): TimelineBar[] {
  const perSec = width / scaleSec
  return segments.flatMap(({ kind, startSec, endSec }) =>
    kind === 'boundary'
      ? []
      : {
          kind,
          x: startSec * perSec,
          width: Math.max(MIN_BAR_WIDTH, (endSec - startSec) * perSec),
        },
  )
}

export const timelineEndSec = (segments: readonly SpeechSegment[]) => segments.at(-1)?.endSec ?? 0
