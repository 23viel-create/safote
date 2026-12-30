import { expect, it } from 'vitest'
import type { ProgressionSnapshot, TrackSnapshot } from './levels'
import { type ProgressMark, computeProgressDeltas } from './progressDelta'
import { makeUnit } from './testFixtures'
import { TEST_PACK as testPack } from './testPack'

const [first, second] = testPack.tracks

const track = (id: string, score: number, changes: Partial<TrackSnapshot> = {}) =>
  ({
    id,
    score,
    prevStageReq: 10,
    nextStageReq: 15,
    unlockableCapLevel: 20,
    ...changes,
  }) as TrackSnapshot

const mark = (
  tracks: TrackSnapshot[],
  changes: Partial<ProgressionSnapshot> = {},
  automated = 0,
): ProgressMark => ({
  snapshot: {
    currentStage: 3,
    nextStage: 4,
    nextStageDef: testPack.stages[1],
    progressToNext: 0.4,
    tracks,
    ...changes,
  } as ProgressionSnapshot,
  units: Array.from({ length: 5 }, (_, i) =>
    makeUnit({ id: `u${i}`, firstAutomatedIso: i < automated ? '2026-01-01T00:00:00.000Z' : null }),
  ),
})

it('finds nothing where nothing went up', () => {
  const same = mark([track(first!.id, 12)], {}, 2)
  expect(computeProgressDeltas(testPack, same, mark([track(first!.id, 12)], {}, 2))).toEqual([])
  // Rounding errors do not count, and neither would a value that went down.
  const less = mark([track(first!.id, 12 + 1e-9)], { progressToNext: 0.3 }, 1)
  expect(computeProgressDeltas(testPack, same, less)).toEqual([])
})

it('lists every track that rose, on the stretch that is being worked on', () => {
  const before = mark([track(first!.id, 12), track(second!.id, 11)])
  const after = mark([track(first!.id, 13.5), track(second!.id, 11.25)])
  expect(computeProgressDeltas(testPack, before, after)).toEqual([
    { kind: 'track', trackId: first!.id, from: 12, to: 13.5, fromRatio01: 0.4, toRatio01: 0.7, isBanked: false },
    { kind: 'track', trackId: second!.id, from: 11, to: 11.25, fromRatio01: 0.2, toRatio01: 0.25, isBanked: false },
  ])
})

it('keeps the bar within its ends, also beyond the target and beyond the cap', () => {
  const before = mark([track(first!.id, 19.5)])
  const [delta] = computeProgressDeltas(testPack, before, mark([track(first!.id, 21)]))
  expect(delta).toMatchObject({ isBanked: true, toRatio01: 1 })
  expect(delta!.fromRatio01).toBeCloseTo(9.5 / 11)
})

it('shows a new stage as the end of its bar, and otherwise the way to the next one', () => {
  const before = mark([])
  expect(
    computeProgressDeltas(testPack, before, mark([], { currentStage: 4, nextStage: 5, progressToNext: 0.1 })),
  ).toEqual([{ kind: 'new_stage', from: 3, to: 4, fromRatio01: 0.4, toRatio01: 1 }])
  expect(computeProgressDeltas(testPack, before, mark([], { progressToNext: 0.55 }))).toEqual([
    { kind: 'stage_progress', nextStage: 4, from: 0.4, to: 0.55, fromRatio01: 0.4, toRatio01: 0.55 },
  ])
})

it('counts words that became automatic', () => {
  const [delta] = computeProgressDeltas(testPack, mark([], {}, 1), mark([], {}, 3))
  expect(delta).toMatchObject({ kind: 'automated_words', from: 1, to: 3 })
  expect(delta!.toRatio01).toBeLessThanOrEqual(1)
  expect(delta!.toRatio01).toBeGreaterThan(delta!.fromRatio01)
})
