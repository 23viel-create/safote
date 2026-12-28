import { describe, expect, it } from 'vitest'
import { selectMicroSessionUnits } from './planner'
import { START, daysAfterStart, makeUnit } from './testFixtures'
import type { LexicalUnit } from './types'

const NOW = daysAfterStart(10)

/** Reviewed at START; low stability means overdue by NOW, high means not due. */
const reviewed = (id: string, stability: number, overrides: Partial<LexicalUnit> = {}) =>
  makeUnit({
    id,
    stage: 'declarative',
    fsrs: {
      difficulty: 5, stability, activeStability: stability,
      lastReviewIso: START.toISOString(), reps: 1, lapses: 0,
    },
    ...overrides,
  })

const ids = (units: LexicalUnit[]) => units.map((unit) => unit.id)
const trap = (meanRtMs: number | null, cvrt: number | null = null) => ({
  transferTrapTag: 'trap', meanRtMs, cvrt,
})

const POOL = [
  makeUnit({ id: 'new' }),
  reviewed('trap-unmeasured', 100, trap(null)),
  reviewed('trap-fast', 100, trap(800, 0.2)),
  reviewed('due-mild', 5),
  reviewed('trap-slow-steady', 100, trap(1500, 0.2)),
  reviewed('not-due-no-trap', 100),
  reviewed('trap-slow-unstable', 100, trap(1500, 0.5)),
  reviewed('due-forgotten', 1),
  reviewed('trap-automated', 100, { ...trap(1500), stage: 'automated' }),
  reviewed('due-tie-b', 2),
  reviewed('due-tie-a', 2),
]

describe('selectMicroSessionUnits', () => {
  it('orders due reviews, then slow traps, then new units', () => {
    expect(ids(selectMicroSessionUnits(POOL, NOW))).toEqual([
      'due-forgotten', 'due-tie-a', 'due-tie-b', 'due-mild',
      'trap-slow-unstable', 'trap-slow-steady', 'trap-fast', 'trap-unmeasured',
      'new',
    ])
  })

  it('does not depend on input order or modify the input', () => {
    const before = ids(POOL)
    const expected = ids(selectMicroSessionUnits(POOL, NOW))
    expect(ids(selectMicroSessionUnits([...POOL].reverse(), NOW))).toEqual(expected)
    expect(ids(POOL)).toEqual(before)
  })

  it('never exceeds maxItems and keeps the highest priorities', () => {
    const many = Array.from({ length: 30 }, (_, i) => reviewed(`u${i}`, 1))
    expect(selectMicroSessionUnits(many, NOW)).toHaveLength(12)
    expect(ids(selectMicroSessionUnits(POOL, NOW, 2))).toEqual(['due-forgotten', 'due-tie-a'])
    expect(selectMicroSessionUnits(POOL, NOW, 0)).toEqual([])
  })
})
