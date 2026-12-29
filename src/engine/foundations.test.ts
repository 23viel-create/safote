import { describe, expect, it } from 'vitest'
import {
  createFoundationProgress,
  findRelatedFoundationId,
  isFoundationDone,
  markFoundationSkippedKnown,
  markFoundationStudied,
  recordFoundationDrillResult,
  selectNextFoundation,
} from './foundations'
import { computeProgressionSnapshot } from './levels'
import { START, daysAfterStart, makeFoundation } from './testFixtures'
import { TEST_CARDS, TEST_PACK } from './testPack'
import type { FoundationLessonProgress } from './types'

const LATER = daysAfterStart(1)
const unseen = createFoundationProgress('grammar-1', 'xx-yy', START)

describe('transitions', () => {
  it('opening a card marks it as studied, once', () => {
    const studied = markFoundationStudied(unseen, LATER)
    expect(studied).toMatchObject({ status: 'studied', updatedAtIso: LATER.toISOString() })
    expect(markFoundationStudied(studied, daysAfterStart(2))).toBe(studied)
    expect(isFoundationDone(studied)).toBe(false)
  })

  it('a drill masters a card from exactly 80%', () => {
    expect(recordFoundationDrillResult(unseen, 0.8, LATER)).toMatchObject({
      status: 'mastered',
      attempts: 1,
      bestAccuracy: 0.8,
    })
    expect(recordFoundationDrillResult(unseen, 0.79, LATER).status).toBe('studied')
  })

  it('a weaker drill later takes nothing back', () => {
    const mastered = recordFoundationDrillResult(unseen, 1, LATER)
    expect(recordFoundationDrillResult(mastered, 0.2, LATER)).toMatchObject({
      status: 'mastered',
      attempts: 2,
      bestAccuracy: 1,
    })
    const known = markFoundationSkippedKnown(unseen, LATER)
    expect(recordFoundationDrillResult(known, 0.2, LATER).status).toBe('skipped_known')
    expect(recordFoundationDrillResult(known, 0.9, LATER).status).toBe('mastered')
  })

  it('a card marked as known is done, but stays apart from a mastered one', () => {
    const known = markFoundationSkippedKnown(unseen, LATER)
    expect(known).toMatchObject({ status: 'skipped_known', attempts: 0, bestAccuracy: null })
    expect(isFoundationDone(known)).toBe(true)
    const mastered = makeFoundation('grammar-1')
    expect(markFoundationSkippedKnown(mastered, LATER)).toBe(mastered)
  })
})

describe('contribution to the track', () => {
  const levelOf = (...foundations: FoundationLessonProgress[]) =>
    computeProgressionSnapshot({
      pack: TEST_PACK,
      foundationCards: TEST_CARDS,
      foundations,
      letters: [],
      assessment: null,
      hvptStats: {},
      units: [],
      patterns: [],
      passages: [],
      sessions: [],
      probes: [],
      now: START,
    }).tracks.find(({ id }) => id === 'letters_sounds')!

  it('counts mastered and skipped cards alike, and reading alone not at all', () => {
    expect(levelOf(makeFoundation('letters-1', 'studied')).currentLevel).toBe(0)
    expect(levelOf(makeFoundation('letters-1', 'mastered')).currentLevel).toBe(2)
    expect(levelOf(makeFoundation('letters-1', 'skipped_known')).currentLevel).toBe(2)
  })

  it('tells the two apart in the advanced detail', () => {
    const { advancedMetrics } = levelOf(
      makeFoundation('letters-1', 'mastered'),
      makeFoundation('letters-2', 'skipped_known'),
    )
    expect(advancedMetrics[0]!.detail).toBe('mastered 1 · known/tested 1 / 2')
  })

  it('ignores cards of other tracks and of other pairs', () => {
    expect(levelOf(makeFoundation('grammar-1')).currentLevel).toBe(0)
    expect(levelOf(makeFoundation('letters-1', 'mastered', 'xx-zz')).currentLevel).toBe(0)
  })
})

describe('next card', () => {
  const next = (progress: FoundationLessonProgress[], after?: string) =>
    selectNextFoundation(TEST_CARDS, progress, 'letters_sounds', after)?.id ?? null

  it('is the first open card of the track', () => {
    expect(next([])).toBe('letters-1')
    expect(next([makeFoundation('letters-1', 'skipped_known')])).toBe('letters-2')
    expect(next([makeFoundation('letters-1'), makeFoundation('letters-2')])).toBeNull()
  })

  it('moves forward first, then returns to what was left open', () => {
    expect(next([], 'letters-1')).toBe('letters-2')
    expect(next([], 'letters-2')).toBe('letters-1')
    expect(next([makeFoundation('letters-1')], 'letters-2')).toBeNull()
  })
})

describe('related card', () => {
  const find = (subject: Parameters<typeof findRelatedFoundationId>[0]) =>
    findRelatedFoundationId(subject, TEST_CARDS)

  it('is found by sound pair, pattern and spelling trap', () => {
    expect(find({ kind: 'sound', contrastId: 'weak' })).toBe('letters-1')
    expect(find({ kind: 'pattern', patternId: 'new' })).toBe('grammar-1')
    expect(find({ kind: 'unit', unit: { id: 'u', transferTrapTag: 'silent' } })).toBe('letters-2')
  })

  it('prefers what is said about the very word, and may find nothing', () => {
    expect(find({ kind: 'unit', unit: { id: 'quite', transferTrapTag: 'other' } })).toBe('letters-2')
    expect(find({ kind: 'unit', unit: { id: 'u', transferTrapTag: undefined } })).toBeNull()
    expect(find({ kind: 'sound', contrastId: 'unknown' })).toBeNull()
  })
})
