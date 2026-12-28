import { describe, expect, it } from 'vitest'
import { placeUnit, scoreDiagnostic } from './diagnostic'
import { type SemanticTrial, needsMoreTrials } from './probe'
import { START, daysAfterStart, makeUnit } from './testFixtures'
import { TEST_PACK } from './testPack'

const trials = (count: number, isCorrect = true): SemanticTrial[] =>
  Array.from({ length: count }, (_, i) => ({ isCorrect, rtMs: i % 2 ? 800 : 1000 }))

const reading = {
  passageId: 'p',
  isPassageUnseen: true,
  unitCount: 180,
  elapsedMs: 90_000,
  comprehensionRatio: 0.8,
}
const score = (overrides: Partial<Parameters<typeof scoreDiagnostic>[0]> = {}) =>
  scoreDiagnostic({
    pack: TEST_PACK, units: [], reading, trials: trials(20), checks: [], now: START, ...overrides,
  })

describe('baseline', () => {
  it('is week 0 with reading and semantic results, and no spoken metrics', () => {
    const { baseline } = score()
    expect(baseline).toMatchObject({
      weekNumber: 0,
      dateIso: START.toISOString(),
      unseenReadingSpeed: 120,
      semanticMeanRtMs: 900,
      meanLengthOfRun: null,
      midClausePausesPerMin: null,
    })
    expect(baseline.semanticCvrt).toBeCloseTo(0.114, 3)
  })

  it('ignores the times of wrong answers', () => {
    const slowErrors = trials(10, false).map((trial) => ({ ...trial, rtMs: 9000 }))
    expect(score({ trials: [...trials(20), ...slowErrors] }).baseline.semanticMeanRtMs).toBe(900)
  })

  it('leaves semantic metrics empty below 20 valid times', () => {
    const { baseline } = score({ trials: [...trials(19), ...trials(11, false)] })
    expect(baseline).toMatchObject({ semanticMeanRtMs: null, semanticCvrt: null })
  })

  it('records no speed when the text cannot have been read', () => {
    const skipped = { ...reading, elapsedMs: 3000 }
    expect(score({ reading: skipped }).baseline.unseenReadingSpeed).toBeNull()
  })
})

describe('starter statuses', () => {
  const known = makeUnit({ id: 'known' })
  const target = makeUnit({ id: 'target', stage: 'target_i_plus_1', introducedAtIso: null })
  const pass = { isCorrect: true, isSlow: false }

  it('promotes fast correct units and sends missed or slow ones to Errorless Intro', () => {
    const units = ['a', 'b', 'c'].map((id) => makeUnit({ id }))
    const { updatedUnits } = score({
      units: [target, ...units],
      checks: [
        { unitId: 'target', ...pass },
        { unitId: 'a', isCorrect: false, isSlow: false },
        { unitId: 'b', isCorrect: true, isSlow: true },
        { unitId: 'c', ...pass },
        { unitId: 'missing', ...pass },
      ],
    })
    expect(updatedUnits.map((u) => [u.id, u.stage, u.introducedAtIso])).toEqual([
      ['target', 'declarative', START.toISOString()],
      ['a', 'target_i_plus_1', null],
      ['b', 'target_i_plus_1', null],
    ])
  })

  it('writes no review, outcome or RT', () => {
    const placed = placeUnit(target, { unitId: 'target', ...pass }, START)
    expect(placed).toMatchObject({ fsrs: target.fsrs, recentOutcomes: [], recentRtMs: [] })
  })

  it('never overrides existing practice', () => {
    const practiced = makeUnit({ fsrs: { ...known.fsrs, reps: 1 } })
    const failed = { unitId: 'u1', isCorrect: false, isSlow: false }
    expect(placeUnit(practiced, failed, daysAfterStart(3))).toBe(practiced)
  })
})

describe('needsMoreTrials', () => {
  it('asks for the planned number, then only for replacements of unusable ones', () => {
    expect(needsMoreTrials(trials(19), 20)).toBe(true)
    expect(needsMoreTrials(trials(20), 20)).toBe(false)
    expect(needsMoreTrials([...trials(19), ...trials(1, false)], 20)).toBe(true)
    expect(needsMoreTrials([...trials(20), ...trials(3, false)], 24)).toBe(true)
    expect(needsMoreTrials([...trials(20), ...trials(4, false)], 24)).toBe(false)
  })
})
