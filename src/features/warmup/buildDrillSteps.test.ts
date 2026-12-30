import { describe, expect, it } from 'vitest'
import { planUnits } from '../../engine/conductor'
import { getLanguagePack, getSeedPack } from '../../languages/allPacks'
import { buildDrillSteps, buildFocusedSteps, buildHvptTrials } from './buildDrillSteps'

const NOW = new Date('2026-01-01T08:00:00.000Z')
const seed = getSeedPack('he-en')
const units = seed.createUnits(NOW)
const pack = getLanguagePack('he-en')
const source = { pack, units, hvpt: seed.hvpt, accuracy: {}, letters: [] }
const plan = (maxUnits: number, maxIntros: number, hvptTrials: number) => ({
  units: planUnits({ pack, units, now: NOW }, maxUnits, maxIntros),
  isSpeedFocus: false,
  hvptTrials,
  leadContrastId: null,
})

/** Deterministic pseudo-random sequence. */
const seeded = () => {
  let state = 7
  return () => (state = (state * 16807) % 2147483647) / 2147483647
}

describe('buildDrillSteps', () => {
  it.each([
    [plan(8, 2, 2), 2, 12],
    [plan(14, 3, 4), 3, 21],
  ])('introduces every new unit before drilling it (case %#)', (session, maxIntros, length) => {
    const steps = buildDrillSteps(session, source, seeded())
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
    expect(intros).toBe(maxIntros)
    expect(steps.every(({ reasonL1 }) => reasonL1 !== '')).toBe(true)
  })

  it('mixes both unit drills and HVPT', () => {
    const kinds = buildDrillSteps(plan(8, 2, 2), source, seeded()).map((s) => s.kind)
    expect(new Set(kinds)).toEqual(new Set(['intro', 'semantic', 'orthographic', 'hvpt']))
  })

  it('asks only for quick decisions when speed is the focus', () => {
    const steps = buildDrillSteps({ ...plan(8, 2, 0), isSpeedFocus: true }, source, seeded())
    expect(new Set(steps.map((s) => s.kind))).toEqual(new Set(['intro', 'semantic']))
  })
})

describe('buildFocusedSteps', () => {
  it('never drills a unit awaiting intro', () => {
    const waiting = new Set(units.filter((u) => !u.introducedAtIso).map((u) => u.id))
    for (const step of buildFocusedSteps('semantic', source, NOW)) {
      expect(step.kind === 'semantic' && waiting.has(step.unitId)).toBe(false)
    }
    const intros = buildFocusedSteps('intro', source, NOW)
    expect(intros.length).toBeGreaterThan(0)
    expect(intros.every((step) => step.kind === 'intro' && waiting.has(step.unitId))).toBe(true)
  })
})

describe('buildHvptTrials', () => {
  it('keeps returning to the pair in focus', () => {
    const trials = buildHvptTrials(seed.hvpt, {}, 4, seeded(), 'live-leave')
    const isLead = trials.map((trial) => trial.contrastId === 'live-leave')
    expect(isLead).toEqual([true, false, true, false])
  })

  it('covers all pairs before repeating and changes voice every time', () => {
    const { pairs, speakerIds } = seed.hvpt
    const trials = buildHvptTrials(seed.hvpt, {}, pairs.length * 3, seeded())
    expect(new Set(trials.slice(0, pairs.length).map((t) => t.words[0])).size).toBe(pairs.length)
    // A pair with voices of its own is never asked for in another one: there is no such clip.
    for (const { contrastId, speakerId } of trials) {
      const pair = pairs.find(({ id }) => id === contrastId)!
      expect(pair.speakerIds ?? speakerIds).toContain(speakerId)
    }
    trials.slice(1).forEach((trial, i) => expect(trial.speakerId).not.toBe(trials[i]!.speakerId))
  })

  it.each(['he-es', 'he-yi'])('asks where the speaker of %s is from with a voice of each region', (pairId) => {
    const { hvpt } = getSeedPack(pairId)
    const pairs = hvpt.pairs.filter(({ regions }) => regions)
    const trials = buildHvptTrials({ ...hvpt, pairs }, {}, 40, seeded())
    expect(new Set(trials.map(({ answer }) => answer)).size).toBe(2)
    for (const { contrastId, regions, answer, speakerId } of trials) {
      const pair = pairs.find(({ id }) => id === contrastId)!
      expect(regions![answer].speakerId).toBe(speakerId)
      regions!.forEach((region, i) => {
        expect(pair.regions![i]!.labelL1).toBe(region.labelL1)
        expect(pair.regions![i]!.speakerIds).toContain(region.speakerId)
      })
    }
    // Ordinary pairs never carry a label that would give the answer away.
    expect(buildHvptTrials(seed.hvpt, {}, 6, seeded()).every(({ regions }) => regions === undefined)).toBe(true)
  })

  it('spells two words that look the same, and says what to listen for', () => {
    const { hvpt } = getSeedPack('he-am')
    const pairs = hvpt.pairs.filter(({ spelled }) => spelled)
    expect(pairs).toHaveLength(7)
    for (const { contrastId, spelled, noteL1 } of buildHvptTrials({ ...hvpt, pairs }, {}, 14, seeded())) {
      const pair = pairs.find(({ id }) => id === contrastId)!
      expect(spelled).toEqual(pair.spelled)
      expect(noteL1).toBe(pair.noteL1)
    }
  })
})
