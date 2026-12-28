import { describe, expect, it } from 'vitest'
import {
  type ReviewRating,
  applyActiveReview,
  applyImplicitReadingCredit,
  getRetrievability,
  isUnitDue,
  markUnitIntroduced,
} from './fsrs'
import { START, THRESHOLDS, daysAfterStart, makeUnit } from './testFixtures'
import type { LexicalUnit } from './types'

const review = (
  unit: LexicalUnit,
  rating: ReviewRating,
  day: number,
  rtMs?: number,
  isCorrect = rating !== 'again',
) =>
  applyActiveReview(unit, rating, {
    now: daysAfterStart(day), rtMs, isCorrect, thresholds: THRESHOLDS,
  })

const declarative = () => review(makeUnit(), 'good', 0, 900)

const automated = () =>
  [600, 620, 610, 590, 605].reduce((unit, rt, i) => review(unit, 'good', i * 3, rt), makeUnit())

describe('applyActiveReview', () => {
  it('refuses a unit that has not passed Errorless Intro', () => {
    const unit = makeUnit({ introducedAtIso: null, stage: 'target_i_plus_1' })
    expect(() => review(unit, 'good', 0, 600)).toThrow('Errorless Intro')
  })

  it('initializes FSRS state on the first review', () => {
    const unit = makeUnit()
    const after = review(unit, 'good', 0, 900)
    expect(after.stage).toBe('declarative')
    expect(after.fsrs).toMatchObject({ reps: 1, lapses: 0, lastReviewIso: START.toISOString() })
    expect(after.fsrs.stability).toBeGreaterThan(0)
    expect(after.fsrs.activeStability).toBe(after.fsrs.stability)
    expect(after.recentRtMs).toEqual([900])
    expect(unit).toEqual(makeUnit())
  })

  it('keeps a new unit in place, without a lapse, when the first attempt fails', () => {
    const after = review(makeUnit(), 'again', 0, 900)
    expect(after.stage).toBe('declarative')
    expect(after.fsrs).toMatchObject({ reps: 1, lapses: 0 })
  })

  it('orders stability by rating', () => {
    const base = declarative()
    const [again, hard, good, easy] = (['again', 'hard', 'good', 'easy'] as const).map(
      (rating) => review(base, rating, 3).fsrs.stability,
    ) as [number, number, number, number]
    expect(again).toBeLessThan(base.fsrs.stability)
    expect(hard).toBeGreaterThan(base.fsrs.stability)
    expect(good).toBeGreaterThan(hard)
    expect(easy).toBeGreaterThan(good)
  })

  it('counts a lapse on "again" after an earlier review', () => {
    expect(review(declarative(), 'again', 3).fsrs).toMatchObject({ reps: 2, lapses: 1 })
  })

  it('ignores invalid RTs and caps the window at the last 20', () => {
    expect(review(makeUnit(), 'good', 0, 50).recentRtMs).toEqual([])
    let unit = makeUnit()
    for (let i = 0; i < 25; i++) unit = review(unit, 'good', i, 1000 + i)
    expect(unit.recentRtMs).toEqual(Array.from({ length: 20 }, (_, i) => 1005 + i))
    expect(unit.recentOutcomes).toHaveLength(20)
  })

  it('promotes to automated at the fifth qualifying sample, not before', () => {
    let unit = makeUnit()
    const stages = [600, 620, 610, 590, 605].map((rt, i) => {
      unit = review(unit, 'good', i * 3, rt)
      return unit.stage
    })
    expect(stages).toEqual([
      'declarative', 'declarative', 'declarative', 'declarative', 'automated',
    ])
    expect(unit.firstAutomatedIso).toBe(daysAfterStart(12).toISOString())
  })

  it('keeps RTs of incorrect answers out of the statistics but records the outcome', () => {
    const before = automated()
    const wrong = review(before, 'again', 20, 700)
    expect(wrong.recentRtMs).toEqual(before.recentRtMs)
    expect(wrong.meanRtMs).toBe(before.meanRtMs)
    expect(wrong.cvrt).toBe(before.cvrt)
    expect(wrong.recentOutcomes).toEqual([...before.recentOutcomes, false])
    expect(review(before, 'hard', 20, 700, false).recentRtMs).toEqual(before.recentRtMs)
  })

  it('does not promote when a recent answer was wrong', () => {
    let unit = review(makeUnit(), 'hard', 0, 600, false)
    for (let i = 1; i < 7; i++) unit = review(unit, 'good', i * 3, 600 + i)
    expect(unit.stage).toBe('declarative')
  })

  it('demotes automated to declarative on a lapse but remembers the achievement', () => {
    const before = automated()
    const after = review(before, 'again', 20, 600)
    expect(before.stage).toBe('automated')
    expect(after.stage).toBe('declarative')
    expect(after.fsrs.lapses).toBe(1)
    expect(after.firstAutomatedIso).toBe(before.firstAutomatedIso)
  })

  it('tolerates a clock that moved backwards', () => {
    const after = review(declarative(), 'good', -5)
    expect(after.fsrs.stability).toBeGreaterThan(0)
  })
})

describe('markUnitIntroduced', () => {
  it('opens the unit for drills without recording a review', () => {
    const unit = makeUnit({ introducedAtIso: null, stage: 'target_i_plus_1' })
    expect(markUnitIntroduced(unit, START)).toEqual({
      ...unit, introducedAtIso: START.toISOString(), stage: 'declarative',
    })
  })

  it('keeps the first introduction date', () => {
    const unit = makeUnit()
    expect(markUnitIntroduced(unit, daysAfterStart(9))).toBe(unit)
  })
})

describe('applyImplicitReadingCredit', () => {
  const read = (unit: LexicalUnit, day: number, creditFactor?: number) =>
    applyImplicitReadingCredit(unit, {
      now: daysAfterStart(day), comprehensionPassed: true, creditFactor,
    })

  it('gives 60% of the Good stability gain by default', () => {
    const base = declarative()
    const goodGain = review(base, 'good', 3).fsrs.stability - base.fsrs.stability
    const gain = read(base, 3).fsrs.stability - base.fsrs.stability
    expect(gain / goodGain).toBeCloseTo(0.6, 10)
  })

  it.each([0.1, 1, 3, 10, 60, 365])(
    'stays strictly below 85%% of Good after %d days, even with creditFactor = 1.0 or more',
    (day) => {
      for (const base of [declarative(), review(makeUnit(), 'easy', 0), automated()]) {
        const at = day + 12 // after the last review of every base unit
        const goodGain = review(base, 'good', at).fsrs.stability - base.fsrs.stability
        expect(goodGain).toBeGreaterThan(0)
        for (const factor of [0.85, 1, 100]) {
          const gain = read(base, at, factor).fsrs.stability - base.fsrs.stability
          expect(gain).toBeGreaterThan(0)
          expect(gain).toBeLessThan(0.85 * goodGain)
        }
      }
    },
  )

  it('does not compound over repeated readings', () => {
    const base = declarative()
    const goodGain = review(base, 'good', 3).fsrs.stability - base.fsrs.stability
    let unit = base
    for (let i = 0; i < 50; i++) unit = read(unit, 1 + i * 0.04, 1)
    expect(unit.fsrs.stability - base.fsrs.stability).toBeLessThan(0.85 * goodGain)
  })

  it('never changes RT data, outcomes, stage, reps or the last review date', () => {
    let unit: LexicalUnit = { ...declarative(), recentRtMs: [600, 610, 605, 600, 615] }
    const before = unit
    for (let day = 1; day < 30; day++) unit = read(unit, day, 1)
    expect(unit).toEqual({
      ...before,
      fsrs: { ...before.fsrs, stability: unit.fsrs.stability },
    })
    expect(unit.fsrs.stability).toBeGreaterThan(before.fsrs.stability)
    expect(unit.stage).toBe('declarative')
  })

  it('gives nothing without comprehension, for i+1 units or before a first review', () => {
    const known = declarative()
    expect(
      applyImplicitReadingCredit(known, { now: daysAfterStart(3), comprehensionPassed: false }),
    ).toBe(known)
    const target: LexicalUnit = { ...known, stage: 'target_i_plus_1' }
    expect(read(target, 3)).toBe(target)
    const unreviewed = makeUnit({ stage: 'declarative' })
    expect(read(unreviewed, 3)).toBe(unreviewed)
  })

  it('never lowers stability', () => {
    const known = declarative()
    expect(read(known, 3, -1)).toBe(known)
    expect(read(known, 0)).toBe(known)
  })
})

describe('retrievability', () => {
  it('decays from 1 to the 90% target after `stability` days', () => {
    const unit = declarative()
    const { stability } = unit.fsrs
    expect(getRetrievability(unit, START)).toBe(1)
    expect(getRetrievability(unit, daysAfterStart(stability))).toBeCloseTo(0.9, 6)
    expect(isUnitDue(unit, daysAfterStart(stability * 0.9))).toBe(false)
    expect(isUnitDue(unit, daysAfterStart(stability * 1.1))).toBe(true)
    expect(isUnitDue(unit, daysAfterStart(stability * 1.1), 0.8)).toBe(false)
  })

  it('treats a never-reviewed unit as due', () => {
    expect(getRetrievability(makeUnit(), START)).toBe(0)
    expect(isUnitDue(makeUnit(), START)).toBe(true)
  })
})
