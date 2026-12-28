import { expect, it } from 'vitest'
import type { SpeechSegment } from '../../engine/vad'
import { MIN_BAR_WIDTH, layoutTimeline, timelineEndSec } from './timeline'

const segments: SpeechSegment[] = [
  { kind: 'speech', startSec: 0, endSec: 4 },
  { kind: 'hesitation', startSec: 4, endSec: 4.3 },
  { kind: 'speech', startSec: 4.3, endSec: 8 },
  { kind: 'boundary', startSec: 8, endSec: 10 },
  { kind: 'speech', startSec: 10, endSec: 20 },
]

it('places bars in proportion to time and leaves boundary pauses empty', () => {
  const bars = layoutTimeline(segments, 40, 400)
  expect(bars.map(({ kind }) => kind)).toEqual(['speech', 'hesitation', 'speech', 'speech'])
  expect(bars[0]).toEqual({ kind: 'speech', x: 0, width: 40 })
  expect(bars.at(-1)).toEqual({ kind: 'speech', x: 100, width: 100 })
})

it('keeps the shortest pause visible', () => {
  expect(layoutTimeline(segments, 90, 100)[1]!.width).toBe(MIN_BAR_WIDTH)
})

it('handles a round without speech', () => {
  expect(layoutTimeline([], 1, 100)).toEqual([])
  expect(timelineEndSec([])).toBe(0)
})
