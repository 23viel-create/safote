import { describe, expect, it } from 'vitest'
import {
  type StageJumpInput,
  type StageJumpResults,
  assessDiagnostic,
  buildStageJumpPlan,
  computeMonotonicPromotion,
  createAssessmentRecord,
  evaluateStageJump,
  selectJumpDrills,
} from './assessments'
import { buildDailyPlan, trackBlock } from './conductor'
import { markFoundationTestedOut, selectNextFoundation } from './foundations'
import { basicSymbolIds, markLettersTestedOut } from './letters'
import { type ProgressionInput, computeProgressionSnapshot, liftToFloor } from './levels'
import type { SemanticTrial } from './probe'
import {
  START,
  daysAfterStart,
  makeFoundation,
  makePassage,
  makeProbe,
  makeSession,
  makeUnit,
} from './testFixtures'
import { TEST_CARDS, TEST_PACK } from './testPack'
import type { AssessmentRecord, TrackId } from './types'
import type { FluencyEstimate } from './vad'

const NOW = daysAfterStart(10)
const HOUR = 3_600_000
const later = (hours: number) => new Date(NOW.getTime() + hours * HOUR)

const units = (count: number) =>
  Array.from({ length: count }, (_, i) =>
    makeUnit({ id: `u${i}`, firstAutomatedIso: START.toISOString() }),
  )

const dataOf = (overrides: Partial<ProgressionInput> = {}): ProgressionInput => ({
  pack: TEST_PACK,
  foundationCards: TEST_CARDS,
  foundations: [],
  letters: [],
  assessment: null,
  hvptStats: {},
  units: [],
  patterns: [],
  passages: [],
  sessions: [],
  probes: [],
  now: NOW,
  ...overrides,
})
const snapshotOf = (overrides?: Partial<ProgressionInput>) =>
  computeProgressionSnapshot(dataOf(overrides))
const levelsOf = (overrides?: Partial<ProgressionInput>) =>
  Object.fromEntries(
    snapshotOf(overrides).tracks.map(({ id, currentLevel, bankedLevels }) => [
      id,
      currentLevel + bankedLevels,
    ]),
  )

/** Stage 1 with 5 words, 1 card and reading done: only speech is missing for stage 2. */
const nearStage2: Partial<ProgressionInput> = {
  units: units(5),
  foundations: [makeFoundation('grammar-1')],
  probes: [
    makeProbe({
      unseenReadingSpeed: 100,
      semanticMeanRtMs: null,
      semanticCvrt: null,
      meanLengthOfRun: null,
    }),
  ],
}

const trials = (rtMs: number, count = 24, wrong = 0): SemanticTrial[] =>
  Array.from({ length: count }, (_, i) => ({
    isCorrect: i >= wrong,
    rtMs: rtMs + (i % 2 === 0 ? 60 : -60),
  }))
const speech = (overrides: Partial<FluencyEstimate> = {}): FluencyEstimate =>
  ({
    speakingDurationSec: 40,
    midClausePausesSec: [],
    boundaryPausesSec: [],
    syllableCount: 120,
    prunedSpeechRateSpm: 180,
    meanLengthOfRun: 6,
    midClausePausesPerMin: 5,
    ...overrides,
  }) as FluencyEstimate
const reading = {
  passageId: 'x',
  isPassageUnseen: true,
  unitCount: 180,
  elapsedMs: 90_000,
  comprehensionRatio: 1,
}
const passing: StageJumpResults = {
  letters_sounds: { correct: 12, total: 14 },
  vocabulary: trials(900),
  patterns: { correct: 7, total: 8 },
  reading,
  speaking: speech(),
}

const jumpInput = (
  data: Partial<ProgressionInput>,
  overrides: Partial<StageJumpInput> = {},
): StageJumpInput => {
  const full = dataOf(data)
  return {
    ...full,
    progression: computeProgressionSnapshot(full),
    probePassages: [{ id: 'a' }, { id: 'b' }],
    probeExposures: {},
    ...overrides,
  }
}
const planOf = (data: Partial<ProgressionInput>, overrides?: Partial<StageJumpInput>) =>
  buildStageJumpPlan(jumpInput(data, overrides))!
const jump = (
  data: Partial<ProgressionInput>,
  results: StageJumpResults,
  record: AssessmentRecord | null = data.assessment ?? null,
  now = NOW,
) =>
  evaluateStageJump(planOf(data), results, {
    pack: TEST_PACK,
    progression: snapshotOf(data),
    record,
    now,
  })

describe('floor', () => {
  it('starts practice from the shown level and still ends at the top', () => {
    const floor = { level: 10, earnedScore: 4, assessedAtIso: '' }
    expect(liftToFloor(4, undefined, 30)).toBe(4)
    expect(liftToFloor(4, floor, 30)).toBe(10)
    expect(liftToFloor(30, floor, 30)).toBe(30)
    const scores = Array.from({ length: 27 }, (_, i) => liftToFloor(4 + i, floor, 30))
    for (const [i, score] of scores.entries()) {
      // Never below either source, and every step of practice still counts.
      expect(score).toBeGreaterThanOrEqual(Math.max(10, 4 + i))
      if (i > 0) expect(score).toBeGreaterThan(scores[i - 1]!)
    }
  })

  it('holds even if the evidence it was built on shrinks', () => {
    expect(liftToFloor(1, { level: 10, earnedScore: 4, assessedAtIso: '' }, 30)).toBe(10)
  })
})

describe('computeMonotonicPromotion', () => {
  const promote = (data: Partial<ProgressionInput>, levels: Partial<Record<TrackId, number>>) =>
    computeMonotonicPromotion(snapshotOf(data), levels, {
      record: data.assessment ?? null,
      now: NOW,
    })

  it('raises what was shown to be higher, and nothing else', () => {
    const { record, raised } = promote(nearStage2, { vocabulary: 8, reading: 1, patterns: 1 })
    expect(raised).toEqual([{ trackId: 'vocabulary', from: 5, to: 8 }])
    expect(Object.keys(record.floors)).toEqual(['vocabulary'])
    expect(levelsOf({ ...nearStage2, assessment: record })).toEqual({
      ...levelsOf(nearStage2),
      vocabulary: 8,
    })
  })

  it('never lowers a level or a stage, whatever the result', () => {
    const { record } = promote(nearStage2, { speaking: 1 })
    const promoted = { ...nearStage2, assessment: record }
    expect(snapshotOf(promoted).currentStage).toBe(2)
    const before = levelsOf(promoted)
    for (const level of [0, 1, 2, 5]) {
      const again = promote(promoted, {
        letters_sounds: level,
        vocabulary: level,
        patterns: level,
        reading: level,
        speaking: 0,
      })
      const after = levelsOf({ ...promoted, assessment: again.record })
      for (const [id, value] of Object.entries(before)) {
        expect(after[id], id).toBeGreaterThanOrEqual(value)
      }
    }
    expect(promote(promoted, {}).record).toBe(record)
  })

  it('goes on from the floor with every new word, without counting old ones twice', () => {
    const { record } = promote({ units: units(5) }, { vocabulary: 10 })
    const with5 = snapshotOf({ units: units(5), assessment: record }).tracks[1]!
    const with7 = snapshotOf({ units: units(7), assessment: record }).tracks[1]!
    expect(with5).toMatchObject({ score: 10, earnedScore: 5, assessedFloorLevel: 10 })
    expect(with7.score).toBeCloseTo(11.6)
  })

  it('stays within the track', () => {
    expect(promote({}, { letters_sounds: 99 }).raised[0]!.to).toBe(10)
  })

  it('belongs to one language', () => {
    const { record } = promote(nearStage2, { speaking: 1 })
    const foreign = { ...record, pairId: 'xx-zz' }
    expect(levelsOf({ ...nearStage2, assessment: foreign })).toEqual(levelsOf(nearStage2))
  })
})

describe('assessDiagnostic', () => {
  const probe = makeProbe({ unseenReadingSpeed: 200, comprehensionRatio: 1, isPassageUnseen: true })
  const assess = (overrides: Partial<Parameters<typeof assessDiagnostic>[0]> = {}) =>
    assessDiagnostic({
      pack: TEST_PACK,
      currentStage: 1,
      probe,
      trials: trials(900),
      spelling: { correct: 7, total: 8 },
      ...overrides,
    })

  it('places strong skills up to two stages ahead', () => {
    expect(assess()).toEqual({
      assessedTrackLevels: { reading: 2, vocabulary: 4 },
      isScriptKnown: true,
    })
    expect(assess({ currentStage: 4 }).assessedTrackLevels.reading).toBe(5)
  })

  it('claims nothing from a weak or unreliable result', () => {
    expect(
      assess({
        probe: { ...probe, comprehensionRatio: 0.5 },
        trials: trials(600, 24, 6),
        spelling: { correct: 6, total: 8 },
      }),
    ).toEqual({ assessedTrackLevels: {}, isScriptKnown: false })
    expect(assess({ probe: { ...probe, isPassageUnseen: false } }).assessedTrackLevels.reading).toBeUndefined()
  })

  it('skips the first letters card in the first session when spelling is strong', () => {
    const letters = markLettersTestedOut(basicSymbolIds(TEST_PACK.scriptSystem), [], 'xx-yy', NOW)
    const foundations = TEST_PACK.scriptSystem.basicCardIds.map((id) =>
      markFoundationTestedOut(makeFoundation(id, 'unseen'), NOW),
    )
    expect(selectNextFoundation(TEST_CARDS, [], 'letters_sounds')!.id).toBe('letters-1')
    expect(selectNextFoundation(TEST_CARDS, foundations, 'letters_sounds')!.id).toBe('letters-2')
    // The test pack has no `letters` source, so only the card counts here.
    expect(levelsOf({ letters, foundations }).letters_sounds).toBe(2)
    const data = dataOf({ letters, foundations, pack: TEST_PACK })
    const plan = buildDailyPlan({ ...data, progression: computeProgressionSnapshot(data) })
    for (const session of Object.values(plan.sessions)) {
      expect(session.foundation?.cardId).not.toBe('letters-1')
    }
    // What was done stays exactly as it was.
    const done = makeFoundation('letters-1', 'mastered')
    expect(markFoundationTestedOut(done, NOW)).toBe(done)
  })
})

describe('buildStageJumpPlan', () => {
  it('tests only the tracks that hold the stage back', () => {
    expect(planOf(nearStage2)).toMatchObject({
      nextStage: 2,
      tracks: [{ trackId: 'speaking', fromLevel: 0, requiredLevel: 1 }],
      availability: { isAvailable: true },
    })
    expect(planOf({}).tracks.map(({ trackId }) => trackId)).toEqual([
      'vocabulary',
      'patterns',
      'reading',
      'speaking',
    ])
  })

  it('is not offered at the top', () => {
    const progression = { ...snapshotOf(), nextStage: null, nextStageDef: null }
    expect(buildStageJumpPlan(jumpInput({}, { progression }))).toBeNull()
  })

  it('needs a text that counts as unseen, but only if reading is tested', () => {
    const probeExposures = {
      a: daysAfterStart(8).toISOString(),
      b: daysAfterStart(5).toISOString(),
    }
    expect(planOf({}, { probeExposures }).availability).toEqual({
      isAvailable: false,
      reason: 'no_fresh_passage',
      untilIso: daysAfterStart(26).toISOString(),
    })
    expect(planOf(nearStage2, { probeExposures }).availability.isAvailable).toBe(true)
    expect(
      planOf({}, { probeExposures: { a: START.toISOString() } }).availability.isAvailable,
    ).toBe(true)
  })
})

describe('evaluateStageJump', () => {
  it('opens the next stage and keeps the surplus when everything passed', () => {
    const data = { units: units(9) }
    const outcome = jump(data, passing)
    expect(outcome).toMatchObject({ hasPassed: true, record: { failedJump: null } })
    const after = snapshotOf({ ...data, assessment: outcome.record })
    expect(after.currentStage).toBe(2)
    expect(levelsOf({ ...data, assessment: outcome.record })).toEqual({
      letters_sounds: 0,
      vocabulary: 9,
      patterns: 1,
      reading: 1,
      speaking: 1,
    })
  })

  it('keeps what passed and leaves the stage when something remains', () => {
    const outcome = jump({}, { ...passing, patterns: { correct: 6, total: 8 }, speaking: null })
    expect(outcome.hasPassed).toBe(false)
    expect(outcome.verdicts).toEqual([
      { trackId: 'vocabulary', miss: null },
      { trackId: 'patterns', miss: 'accuracy' },
      { trackId: 'reading', miss: null },
      { trackId: 'speaking', miss: 'not_measured' },
    ])
    expect(outcome.record.failedJump).toEqual({
      nextStage: 2,
      atIso: NOW.toISOString(),
      remainingTracks: ['patterns', 'speaking'],
    })
    const after = snapshotOf({ assessment: outcome.record })
    expect(after).toMatchObject({ currentStage: 1 })
    expect([...after.blockingTracks].sort()).toEqual(['patterns', 'speaking'])
    expect(planOf({ assessment: outcome.record }).tracks.map((t) => t.trackId)).toEqual([
      'patterns',
      'speaking',
    ])
  })

  const missOf = (trackId: TrackId, results: StageJumpResults) =>
    jump({}, { ...passing, ...results }).verdicts.find((verdict) => verdict.trackId === trackId)!.miss

  it('asks for accurate, fast and steady access to words', () => {
    expect(missOf('vocabulary', { vocabulary: trials(500, 24, 5) })).toBe('accuracy')
    expect(missOf('vocabulary', { vocabulary: trials(1500) })).toBe('speed')
    const uneven = trials(1000).map((t, i) => ({ ...t, rtMs: i % 2 ? 1700 : 400 }))
    expect(missOf('vocabulary', { vocabulary: uneven })).toBe('steadiness')
    expect(missOf('vocabulary', { vocabulary: trials(900, 12) })).toBe('not_measured')
    expect(missOf('vocabulary', { vocabulary: [] })).toBe('not_measured')
  })

  it('counts reading only on a new text, with comprehension, at a real pace', () => {
    expect(missOf('reading', { reading: { ...reading, comprehensionRatio: 0.7 } })).toBe('comprehension')
    expect(missOf('reading', { reading: { ...reading, elapsedMs: 240_000 } })).toBe('speed')
    expect(missOf('reading', { reading: { ...reading, isPassageUnseen: false } })).toBe('not_measured')
    expect(missOf('reading', { reading: { ...reading, elapsedMs: 5_000 } })).toBe('not_measured')
    expect(missOf('reading', { reading: { ...reading, elapsedMs: 0 } })).toBe('not_measured')
  })

  it('asks for enough speech, in long runs, with few pauses', () => {
    expect(missOf('speaking', { speaking: speech({ speakingDurationSec: 14 }) })).toBe('not_measured')
    expect(missOf('speaking', { speaking: speech({ meanLengthOfRun: 2.5 }) })).toBe('run_length')
    expect(missOf('speaking', { speaking: speech({ midClausePausesPerMin: 40 }) })).toBe('pauses')
  })

  it('tests letters when they hold the stage back', () => {
    const data = {
      ...nearStage2,
      units: units(9),
      assessment: {
        ...createAssessmentRecord('xx-yy'),
        floors: Object.fromEntries(
          (['patterns', 'reading', 'speaking'] as const).map((id) => [
            id,
            { level: 2, earnedScore: 0, assessedAtIso: '' },
          ]),
        ),
      },
    }
    expect(planOf(data)).toMatchObject({ nextStage: 3, tracks: [{ trackId: 'letters_sounds' }] })
    expect(jump(data, { letters_sounds: { correct: 11, total: 14 } }).hasPassed).toBe(false)
    const { record, hasPassed } = jump(data, { letters_sounds: { correct: 12, total: 14 } })
    expect(hasPassed).toBe(true)
    expect(snapshotOf({ ...data, assessment: record }).currentStage).toBe(3)
  })
})

describe('retry', () => {
  const { record } = jump(nearStage2, { speaking: null })
  const after = (hours: number, sessions = [] as ReturnType<typeof makeSession>[]) =>
    planOf({ ...nearStage2, assessment: record, sessions, now: later(hours) }).availability
  const session = (hours: number, ...completedBlocks: string[]) =>
    makeSession(0, { id: `s${hours}`, dateIso: later(hours).toISOString(), completedBlocks })

  it('waits a day', () => {
    expect(after(1)).toEqual({
      isAvailable: false,
      reason: 'cooldown',
      untilIso: later(24).toISOString(),
      practiceTracks: ['speaking'],
    })
    expect(after(23.9).isAvailable).toBe(false)
    expect(after(24).isAvailable).toBe(true)
  })

  it('or for one session on what remained', () => {
    expect(after(1, [session(0.5, 'reading', 'words')]).isAvailable).toBe(false)
    expect(after(1, [session(-1, 'speaking')]).isAvailable).toBe(false)
    expect(after(1, [session(0.5, 'speaking')]).isAvailable).toBe(true)
    expect(after(1, [session(0.5, trackBlock('speaking'))]).isAvailable).toBe(true)
  })

  it('does not hold back a different stage', () => {
    const other = { ...record, failedJump: { ...record.failedJump!, nextStage: 3 } }
    expect(planOf({ ...nearStage2, assessment: other }).availability.isAvailable).toBe(true)
  })

  it('brings what remained to the front of the daily plan', () => {
    const data = dataOf({ units: units(1), foundationCards: [], passages: [makePassage('p1')] })
    const focusWith = (remainingTracks: TrackId[]) => {
      const assessment: AssessmentRecord = {
        ...createAssessmentRecord('xx-yy'),
        failedJump: { nextStage: 2, atIso: NOW.toISOString(), remainingTracks },
      }
      const input = { ...data, assessment }
      const progression = computeProgressionSnapshot(input)
      return buildDailyPlan({
        ...input,
        probes: [makeProbe({ dateIso: NOW.toISOString() })],
        progression,
      }).focusTrack
    }
    expect(focusWith(['reading'])).toBe('reading')
    expect(focusWith(['speaking'])).toBe('speaking')
  })
})

describe('selectJumpDrills', () => {
  const patterns = Array.from({ length: 12 }, (_, p) => ({
    drills: Array.from({ length: 5 }, (_, d) => `${p}-${d}`),
  }))

  it('spreads over early patterns first, and over all of them later', () => {
    const early = selectJumpDrills(patterns, 2, 8, () => 0.4)
    expect(new Set(early).size).toBe(8)
    expect(new Set(early.map((id) => id.split('-')[0])).size).toBe(6)
    expect(early.every((id) => Number(id.split('-')[0]) < 6)).toBe(true)
    const late = selectJumpDrills(patterns, 9, 12, () => 0.4)
    expect(new Set(late.map((id) => id.split('-')[0])).size).toBe(12)
  })

  it('gives what there is when there is less than asked', () => {
    expect(selectJumpDrills([{ drills: ['a', 'b'] }], 9, 8, () => 0)).toHaveLength(2)
    expect(selectJumpDrills([], 9, 8, () => 0)).toEqual([])
  })
})

it('leaves exchanges, which have no drills, out of a stage jump', () => {
  const patterns = [{ drills: [] }, { drills: [] }, { drills: ['a', 'b', 'c'] }]
  expect(selectJumpDrills(patterns, 1, 2, () => 0)).toHaveLength(2)
})
