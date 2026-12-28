import { describe, expect, it } from 'vitest'
import { getSeedPack } from '../../languages'
import {
  MICRO_PLAN,
  WARMUP_PLAN,
  buildDrillSteps,
  buildFocusedSteps,
  buildHvptTrials,
} from './buildDrillSteps'

const NOW = new Date('2026-01-01T08:00:00.000Z')
const seed = getSeedPack('he-en')
const units = seed.createUnits(NOW)

/** Deterministic pseudo-random sequence. */
const seeded = () => {
  let state = 7
  return () => (state = (state * 16807) % 2147483647) / 2147483647
}

describe('buildDrillSteps', () => {
  it.each([
    ['micro', MICRO_PLAN, 12],
    ['warmup', WARMUP_PLAN, 21],
  ])('%s introduces every new unit before drilling it', (_, plan, length) => {
    const steps = buildDrillSteps(units, seed.hvpt, {}, plan, NOW, seeded())
    expect(steps).toHaveLength(length)
    const introduced = new Set(units.filter((u) => u.introducedAtIso).map((u) => u.id))
    let intros = 0
    for (const step of steps) {
      if (step.kind === 'hvpt') continue
      if (step.kind === 'intro') {
        intros++
        introduced.add(step.unitId)
      } else expect(introduced).toContain(step.unitId)
    }
    expect(intros).toBe(plan.maxIntros)
  })

  it('mixes both unit drills and HVPT', () => {
    const kinds = buildDrillSteps(units, seed.hvpt, {}, MICRO_PLAN, NOW, seeded()).map((s) => s.kind)
    expect(new Set(kinds)).toEqual(new Set(['intro', 'semantic', 'orthographic', 'hvpt']))
  })
})

describe('buildFocusedSteps', () => {
  it('never drills a unit awaiting intro', () => {
    const waiting = new Set(units.filter((u) => !u.introducedAtIso).map((u) => u.id))
    for (const step of buildFocusedSteps('semantic', units, seed.hvpt, {}, NOW)) {
      expect(step.kind === 'semantic' && waiting.has(step.unitId)).toBe(false)
    }
    const intros = buildFocusedSteps('intro', units, seed.hvpt, {}, NOW)
    expect(intros).toHaveLength(waiting.size)
  })
})

describe('buildHvptTrials', () => {
  it('covers all pairs before repeating and changes voice every time', () => {
    const trials = buildHvptTrials(seed.hvpt, {}, 12, seeded())
    expect(new Set(trials.slice(0, 6).map((t) => t.words[0])).size).toBe(6)
    trials.slice(1).forEach((trial, i) => expect(trial.speakerId).not.toBe(trials[i]!.speakerId))
  })
})
