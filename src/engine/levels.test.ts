import { describe, expect, it } from 'vitest'
import { type LevelInput, computeLevelSnapshot, levelPosition } from './levels'
import { START, daysAfterStart, makePattern, makeProbe, makeSession, makeUnit } from './testFixtures'
import { TEST_PACK } from './testPack'

const automatedIso = START.toISOString()
const units = (count: number, isAutomated = true) =>
  Array.from({ length: count }, (_, i) =>
    makeUnit({ id: `u${i}`, firstAutomatedIso: isAutomated ? automatedIso : null }),
  )
const patterns = (count: number) =>
  Array.from({ length: count }, (_, i) =>
    makePattern({ id: `p${i}`, firstAutomatedIso: automatedIso }),
  )
const probe = (speed: number, rtMs: number, cvrt: number, run: number | null = null) =>
  makeProbe({
    unseenReadingSpeed: speed,
    semanticMeanRtMs: rtMs,
    semanticCvrt: cvrt,
    meanLengthOfRun: run,
  })

const snapshot = (overrides: Partial<LevelInput> = {}) =>
  computeLevelSnapshot({
    pack: TEST_PACK,
    units: [],
    patterns: [],
    probes: [],
    sessions: [],
    now: daysAfterStart(1),
    ...overrides,
  })
const requirement = (id: string, overrides: Partial<LevelInput>) =>
  snapshot(overrides).requirements.find((r) => r.id === id)!

describe('level 0 to 5', () => {
  it('starts at 0 with nothing measured', () => {
    const start = snapshot()
    expect(start).toMatchObject({
      currentLevel: 0,
      nextLevel: 1,
      progressInLevel: 0,
      strongestArea: null,
      estimatedSessionsToNext: null,
    })
    expect(start.requirements.map(({ id }) => id)).toEqual(['reading', 'retrieval'])
    expect(start.requirements[0]!.currentDisplay).toBe('not measured')
  })

  it.each([
    [0, 0, probe(79, 1000, 0.3), 0],
    [0, 0, probe(80, 1500, 0.9), 1],
    [2, 1, probe(100, 1200, 0.4), 2],
    [4, 2, probe(120, 1000, 0.35, 4), 3],
    [6, 3, probe(140, 900, 0.3, 5), 4],
    [8, 4, probe(160, 780, 0.25, 6), 5],
  ])('%i units and %i patterns with matching measurements', (words, sentences, result, level) => {
    const { currentLevel } = snapshot({
      units: units(words),
      patterns: patterns(sentences),
      probes: [result],
    })
    expect(currentLevel).toBe(level)
  })

  it('has no next level at the top', () => {
    const top = snapshot({
      units: units(20),
      patterns: patterns(9),
      probes: [probe(300, 500, 0.1, 9)],
      sessions: [0, 1, 2, 3].map((day) => makeSession(day, { levelBefore: 4 })),
    })
    expect(top).toMatchObject({
      currentLevel: 5,
      nextLevel: null,
      progressInLevel: 1,
      estimatedSessionsToNext: null,
      estimatedWeeksToNext: null,
    })
    expect(levelPosition(top)).toBe(5)
    expect(top.requirements.every(({ met }) => met)).toBe(true)
  })

  it('needs every gate: mastery cannot replace comprehension, or the reverse', () => {
    const strong = probe(200, 600, 0.2, 9)
    expect(snapshot({ units: units(20), patterns: patterns(9) }).currentLevel).toBe(0)
    expect(snapshot({ probes: [strong] }).currentLevel).toBe(1)
    expect(snapshot({ units: units(20), probes: [strong] }).currentLevel).toBe(1)
    const guessed = { ...strong, comprehensionRatio: 0.5 }
    expect(
      snapshot({ units: units(20), patterns: patterns(9), probes: [guessed] }).currentLevel,
    ).toBe(0)
  })

  it('ignores a reading speed that does not count', () => {
    const familiar = { ...probe(200, 600, 0.2), isPassageUnseen: false }
    expect(requirement('reading', { probes: [familiar] })).toMatchObject({
      isMeasured: false,
      ratio01: 0,
      met: false,
    })
  })

  it('needs speed and stability in the same probe', () => {
    const fast = probe(200, 600, 0.9)
    const steady = { ...probe(200, 3000, 0.1), weekNumber: 1 }
    const base = { units: units(2), patterns: patterns(1) }
    expect(snapshot({ ...base, probes: [fast, steady] }).currentLevel).toBe(1)
  })

  it('names the ability that reaches furthest', () => {
    expect(snapshot({ probes: [probe(150, 1400, 0.5)] }).strongestArea).toBe('reading')
    expect(snapshot({ probes: [probe(85, 800, 0.26)] }).strongestArea).toBe('retrieval')
  })

  it('shows exact values only in the advanced detail', () => {
    const { requirements } = snapshot({ probes: [probe(90, 1300, 0.45)] })
    const byId = Object.fromEntries(requirements.map((r) => [r.id, r]))
    expect(byId.reading!.advancedDetail).toBe('90 / ≥ 100 WPM · C ≥ 0.8')
    expect(byId.retrieval!.advancedDetail).toBe('RT 1300 / ≤ 1200 ms · CVRT 0.45 / ≤ 0.4')
    expect(byId.reading!.currentDisplay).toBe('on the way')
    for (const { ratio01 } of requirements) {
      expect(ratio01).toBeGreaterThanOrEqual(0)
      expect(ratio01).toBeLessThan(1)
    }
  })
})

describe('progress never falls', () => {
  const base = { units: units(3), patterns: patterns(1), probes: [probe(110, 1100, 0.38)] }

  it('stays the same through a long break', () => {
    const before = snapshot(base)
    const after = snapshot({ ...base, now: daysAfterStart(400) })
    expect(before.currentLevel).toBe(2)
    expect(after).toEqual(before)
  })

  it('stays the same after a lapse and after a weaker probe', () => {
    const before = levelPosition(snapshot(base))
    const demoted = base.units.map((unit) => ({ ...unit, stage: 'declarative' as const }))
    const weaker = { ...probe(40, 2500, 0.9), weekNumber: 1 }
    const after = snapshot({ ...base, units: demoted, probes: [...base.probes, weaker] })
    expect(levelPosition(after)).toBe(before)
  })

  it('moves a little with practice, but practice alone never passes a gate', () => {
    const practiced = units(40, false).map((unit) => ({ ...unit, recentOutcomes: [true] }))
    const drilled = units(40, false).map((unit) => ({
      ...unit,
      recentOutcomes: Array<boolean>(20).fill(true),
    }))
    const probes = [probe(90, 1300, 0.45)]
    const [none, some, much] = [units(40, false), practiced, drilled].map(
      (list) => requirement('words', { units: list, probes }).ratio01,
    )
    expect(none).toBe(0)
    expect(some).toBeGreaterThan(0)
    expect(much).toBeGreaterThan(some!)
    expect(much).toBeLessThanOrEqual(0.5)
    expect(requirement('words', { units: drilled, probes }).met).toBe(false)
  })
})

describe('pace forecast', () => {
  // Level 1 and one of the two words for level 2, which has four requirements in all.
  const state = {
    units: units(1),
    probes: [{ ...probe(80, 1500, 0), semanticCvrt: null }],
  }
  const position = levelPosition(snapshot(state))
  const history = (days: number[], levelBefore = 1) =>
    days.map((day) => makeSession(day, { levelBefore }))

  it('needs three sessions', () => {
    const two = snapshot({ ...state, sessions: history([0, 3]), now: daysAfterStart(4) })
    expect(two.estimatedSessionsToNext).toBeNull()
    expect(two.estimatedWeeksToNext).toBeNull()
  })

  it('projects the gain per session', () => {
    expect(position).toBeCloseTo(1.125)
    const result = snapshot({
      ...state,
      sessions: history([0, 2, 5, 7, 9, 11, 14]),
      now: daysAfterStart(14),
    })
    // 0.125 in 7 sessions leaves 0.875 for 49 more, at 3.5 a week.
    expect(result.estimatedSessionsToNext).toBe(49)
    expect(result.estimatedWeeksToNext).toBe(14)
  })

  it('does not change during a break', () => {
    const sessions = history([0, 3, 7, 10])
    const [soon, late] = [11, 90].map((day) =>
      snapshot({ ...state, sessions, now: daysAfterStart(day) }),
    )
    expect(soon!.estimatedSessionsToNext).not.toBeNull()
    expect(late).toEqual(soon)
  })

  it('uses only the last 28 days of practice', () => {
    const old = history([0, 1, 2, 3], 0)
    const recent = history([60, 62, 64])
    const result = snapshot({ ...state, sessions: [...recent, ...old], now: daysAfterStart(65) })
    expect(result.estimatedSessionsToNext).toBe(21)
  })

  it('offers nothing without a gain or without recorded positions', () => {
    expect(
      snapshot({ ...state, sessions: history([0, 1, 2], position) }).estimatedSessionsToNext,
    ).toBeNull()
    expect(
      snapshot({ ...state, sessions: [0, 1, 2].map((day) => makeSession(day)) })
        .estimatedSessionsToNext,
    ).toBeNull()
  })
})

it('ignores records of other language pairs', () => {
  const foreign = { pairId: 'xx-zz' }
  const result = snapshot({
    units: units(20).map((unit) => ({ ...unit, ...foreign })),
    patterns: patterns(9).map((pattern) => ({ ...pattern, ...foreign })),
    probes: [{ ...probe(300, 500, 0.1, 9), ...foreign }],
    sessions: [0, 0.1, 0.2].map((day) => makeSession(day, { ...foreign, levelBefore: 0 })),
  })
  expect(result).toEqual(snapshot())
})
