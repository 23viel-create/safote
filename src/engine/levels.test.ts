import { describe, expect, it } from 'vitest'
import { getLanguagePack, getSeedPack } from '../languages/allPacks'
import { tierOfStage } from '../languages/contentTiers'
import { applyActiveReview } from './fsrs'
import {
  type ProgressionInput,
  automatedWordsGoal,
  computeProgressionSnapshot,
  stagePosition,
} from './levels'
import { passageBlock } from './passageOrder'
import {
  START,
  THRESHOLDS,
  daysAfterStart,
  makeFoundation,
  makePassage,
  makePattern,
  makeProbe,
  makeSession,
  makeUnit,
} from './testFixtures'
import { TEST_CARDS, TEST_PACK } from './testPack'
import type { TrackId } from './types'

const automatedIso = START.toISOString()
const units = (count: number) =>
  Array.from({ length: count }, (_, i) => makeUnit({ id: `u${i}`, firstAutomatedIso: automatedIso }))
const patterns = (count: number) =>
  Array.from({ length: count }, (_, i) =>
    makePattern({ id: `p${i}`, firstAutomatedIso: automatedIso }),
  )

const snapshot = (overrides: Partial<ProgressionInput> = {}) =>
  computeProgressionSnapshot({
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
    now: daysAfterStart(1),
    ...overrides,
  })
const track = (id: TrackId, overrides: Partial<ProgressionInput> = {}) =>
  snapshot(overrides).tracks.find((entry) => entry.id === id)!

/** Exactly what stage 2 takes. */
const forStage2: Partial<ProgressionInput> = {
  units: units(2),
  patterns: patterns(1),
  probes: [makeProbe({ unseenReadingSpeed: 85, meanLengthOfRun: 3.2 })],
}
/** Everything stage 3 takes, except letters. */
const beyondLetters: Partial<ProgressionInput> = {
  units: units(4),
  patterns: patterns(2),
  probes: [makeProbe({ unseenReadingSpeed: 100, meanLengthOfRun: 4 })],
}

describe('12 stages', () => {
  it('starts at stage 1 with nothing', () => {
    expect(snapshot()).toMatchObject({
      currentStage: 1,
      nextStage: 2,
      officialStageDef: { titleL1: 'stage 1' },
      nextStageDef: { titleL1: 'stage 2' },
      progressToNext: 0,
      strongestTrack: null,
    })
  })

  it('advances only when every active track meets its threshold', () => {
    expect(snapshot(forStage2).currentStage).toBe(2)
    expect(snapshot({ ...forStage2, units: units(1) }).currentStage).toBe(1)
    expect(snapshot({ ...forStage2, patterns: [] }).currentStage).toBe(1)
    expect(snapshot({ ...forStage2, probes: [] }).currentStage).toBe(1)
  })

  it('names what is missing, however far the others are', () => {
    const { currentStage, blockingTracks, strongestTrack } = snapshot({
      ...forStage2,
      units: units(20),
      probes: [makeProbe({ unseenReadingSpeed: 85 })],
    })
    expect(currentStage).toBe(1)
    expect(blockingTracks).toEqual(['speaking'])
    expect(strongestTrack).toBe('vocabulary')
  })

  it('does not wait for a track whose threshold is 0', () => {
    // Letters stand at 0, and only stage 3 asks for them.
    const atTwo = snapshot(forStage2)
    expect(atTwo.currentStage).toBe(2)
    expect(track('letters_sounds')).toMatchObject({ nextStageReq: 0, isBlockingNextStage: false })
    expect(snapshot(beyondLetters)).toMatchObject({
      currentStage: 2,
      blockingTracks: ['letters_sounds'],
    })
    expect(
      snapshot({ ...beyondLetters, foundations: [makeFoundation('letters-1')] }).currentStage,
    ).toBe(3)
  })

  it('skips ahead when several stages are met at once, and ends at 12', () => {
    const zero = TEST_PACK.stages.map((stage) => ({
      ...stage,
      requiredTrackLevels: { ...stage.requiredTrackLevels, letters_sounds: 0, patterns: 0, reading: 0, speaking: 0 },
    }))
    const top = snapshot({ pack: { ...TEST_PACK, stages: zero }, units: units(22) })
    expect(top).toMatchObject({
      currentStage: 12,
      nextStage: null,
      nextStageDef: null,
      progressToNext: 1,
      blockingTracks: [],
      estimatedSessionsToNext: null,
    })
    expect(top.tracks[1]).toMatchObject({ windowRatio01: 1, isBlockingNextStage: false })
  })
})

describe('stage window', () => {
  it('measures only between this stage and the next', () => {
    // Stage 2 takes 2 word levels and stage 3 takes 4.
    expect(track('vocabulary', { ...forStage2, units: units(3) })).toMatchObject({
      currentLevel: 3,
      prevStageReq: 2,
      nextStageReq: 4,
      windowRatio01: 0.5,
      surplusLevels: 0,
      isBlockingNextStage: true,
    })
  })

  it('is empty at the lower end, full at the upper, and never beyond', () => {
    expect(track('vocabulary', forStage2).windowRatio01).toBe(0)
    expect(track('vocabulary', { units: units(2) }).windowRatio01).toBe(1)
    expect(track('vocabulary', { units: units(3) })).toMatchObject({
      windowRatio01: 1,
      surplusLevels: 1,
      isBlockingNextStage: false,
    })
  })

  it('shows the part of a level still being earned', () => {
    const practiced = makeUnit({ fsrs: { ...makeUnit().fsrs, reps: 6 } })
    expect(track('vocabulary', { units: [practiced] })).toMatchObject({
      currentLevel: 0,
      windowRatio01: 0.25,
    })
  })
})

describe('full track and lookahead cap', () => {
  it('leaves a closed track open to its end', () => {
    expect(
      track('letters_sounds', { foundations: TEST_CARDS.map(({ id }) => makeFoundation(id)) }),
    ).toMatchObject({
      currentLevel: 4,
      maxLevel: 10,
      fullRatio01: 0.4,
      unlockableCapLevel: 10,
      isAtLookaheadCap: false,
    })
  })

  it('holds the others at what the stage after next takes, and banks the rest', () => {
    // At stage 1 that is stage 3, which takes 4 word levels.
    expect(track('vocabulary', { units: units(4) })).toMatchObject({
      currentLevel: 4,
      unlockableCapLevel: 4,
      isAtLookaheadCap: true,
      bankedLevels: 0,
    })
    expect(track('vocabulary', { units: units(7) })).toMatchObject({
      currentLevel: 4,
      bankedLevels: 3,
      surplusLevels: 2,
    })
  })

  it('counts banked levels as soon as the stage rises', () => {
    expect(track('vocabulary', { ...forStage2, units: units(7) })).toMatchObject({
      currentLevel: 6,
      unlockableCapLevel: 6,
      bankedLevels: 1,
    })
  })

  it('never looks past stage 12', () => {
    const { tracks } = snapshot({
      pack: {
        ...TEST_PACK,
        stages: TEST_PACK.stages.slice(0, 2),
      },
      units: units(9),
    })
    expect(tracks[1]!.unlockableCapLevel).toBe(2)
  })
})

describe('sources', () => {
  it('counts sound pairs once they are reliable, and different stories once', () => {
    const hvptStats = {
      solid: { attempts: 10, correct: 9 },
      early: { attempts: 3, correct: 3 },
      weaker: { attempts: 30, correct: 15, isPassed: true as const },
    }
    expect(track('letters_sounds', { hvptStats }).currentLevel).toBe(2)
    const read = [1, 2].map((day) => makeSession(day, { completedBlocks: [passageBlock('a')] }))
    expect(
      track('reading', { passages: [makePassage('a'), makePassage('b')], sessions: read })
        .currentLevel,
    ).toBe(1)
  })

  it('limits what the number of sessions alone can bring', () => {
    const sessions = (count: number) => Array.from({ length: count }, (_, i) => makeSession(i))
    expect(track('speaking', { sessions: sessions(2) }).currentLevel).toBe(1)
    expect(track('speaking', { sessions: sessions(40) }).currentLevel).toBe(2)
  })

  it('needs speed and stability of word access in the same probe', () => {
    const access = (rtMs: number, cvrt: number) =>
      makeProbe({ semanticMeanRtMs: rtMs, semanticCvrt: cvrt })
    expect(track('vocabulary', { probes: [access(1100, 0.3)] }).currentLevel).toBe(2)
    expect(
      track('vocabulary', { probes: [access(1100, 0.6), access(1450, 0.3)] }).currentLevel,
    ).toBe(1)
  })

  it('ignores a reading speed that does not count', () => {
    const probes = [makeProbe({ unseenReadingSpeed: 150, comprehensionRatio: 0.5 })]
    expect(track('reading', { probes }).currentLevel).toBe(0)
  })
})

describe('a level once earned stays', () => {
  it('through a long break', () => {
    const later = snapshot({ ...forStage2, now: daysAfterStart(400) })
    expect(later).toEqual(snapshot({ ...forStage2 }))
  })

  it('after lapses, wrong answers and a weaker probe', () => {
    const [first, ...others] = units(2)
    const lapsed = applyActiveReview(first!, 'again', {
      now: daysAfterStart(1),
      isCorrect: false,
      thresholds: THRESHOLDS,
    })
    expect(lapsed.stage).toBe('declarative')
    const weaker = snapshot({
      ...forStage2,
      units: [lapsed, ...others],
      probes: [...forStage2.probes!, makeProbe({ weekNumber: 1, unseenReadingSpeed: 60, meanLengthOfRun: 2 })],
    })
    expect(weaker.currentStage).toBe(2)
    expect(stagePosition(weaker)).toBe(stagePosition(snapshot(forStage2)))
  })

  it('also for practice that is still below a level', () => {
    let unit = makeUnit()
    const score = () => track('vocabulary', { units: [unit] }).windowRatio01
    let previous = score()
    for (const [day, isCorrect] of [true, true, false, true, false, false, true].entries()) {
      unit = applyActiveReview(unit, isCorrect ? 'good' : 'again', {
        now: daysAfterStart(day),
        isCorrect,
        thresholds: THRESHOLDS,
      })
      expect(score()).toBeGreaterThanOrEqual(previous)
      previous = score()
    }
    expect(previous).toBeGreaterThan(0)
  })
})

describe('pace forecast', () => {
  /** Half of the way to stage 2 (0 of 1 in two of the four tracks). */
  const halfway: Partial<ProgressionInput> = {
    units: units(2),
    patterns: patterns(1),
  }
  const at = (day: number, stageBefore?: number) =>
    makeSession(day, { completedBlocks: ['words'], stageBefore })

  it('needs three sessions', () => {
    const { estimatedSessionsToNext } = snapshot({ ...halfway, sessions: [at(0, 1), at(1, 1.2)] })
    expect(estimatedSessionsToNext).toBeNull()
  })

  it('projects the gain per session', () => {
    const sessions = [at(0, 1), at(3, 1.1), at(7, 1.2), at(14, 1.4)]
    expect(snapshot({ ...halfway, sessions, now: daysAfterStart(15) })).toMatchObject({
      progressToNext: 0.5,
      estimatedSessionsToNext: 4,
      estimatedWeeksToNext: 2,
    })
  })

  it('does not change during a break', () => {
    const sessions = [at(0, 1), at(3, 1.1), at(7, 1.2)]
    const soon = snapshot({ ...halfway, sessions, now: daysAfterStart(8) })
    const late = snapshot({ ...halfway, sessions, now: daysAfterStart(90) })
    expect(late.estimatedSessionsToNext).toBe(soon.estimatedSessionsToNext)
    expect(late.estimatedSessionsToNext).not.toBeNull()
  })

  it('uses only the last 28 days of practice', () => {
    const old = [at(0, 1), at(1, 1)]
    const recent = [at(60, 1.25), at(62, 1.3), at(64, 1.4)]
    const now = daysAfterStart(65)
    expect(snapshot({ ...halfway, sessions: [...old, ...recent], now })).toEqual(
      expect.objectContaining({ estimatedSessionsToNext: 6 }),
    )
  })

  it('never reads positions on the former scale', () => {
    const sessions = [0, 1, 2].map((day) =>
      makeSession(day, { completedBlocks: ['words'], levelBefore: 0.2 }),
    )
    expect(snapshot({ ...halfway, sessions }).estimatedSessionsToNext).toBeNull()
  })
})

it('ignores records of other language pairs', () => {
  const foreign = <T extends { pairId: string }>(items: T[] | undefined) =>
    items?.map((item) => ({ ...item, pairId: 'xx-zz' })) ?? []
  expect(
    snapshot({
      units: foreign(units(9)),
      patterns: foreign(patterns(9)),
      foundations: [makeFoundation('grammar-1', 'mastered', 'xx-zz')],
      probes: foreign([makeProbe({ unseenReadingSpeed: 200, meanLengthOfRun: 9 })]),
      sessions: foreign([makeSession(0)]),
      passages: foreign([makePassage('a')]),
    }),
  ).toEqual(snapshot())
})

/** A reading speed that reaches the last level of each pack, and one that stops short of it. */
const SPEEDS = [
  ['he-en', 230, 150],
  ['he-ru', 160, 100],
  ['he-ar', 125, 80],
  ['he-fr', 235, 140],
  ['he-es', 225, 115],
  ['he-zh', 155, 75],
  ['he-ja', 355, 190],
  ['he-am', 120, 55],
  ['he-yi', 175, 85],
  ['he-he', 272, 200],
] as const

describe.each(SPEEDS)('the way through the %s pack, offline', (pairId, fastSpeed, slowSpeed) => {
  const pack = getLanguagePack(pairId)
  const seed = getSeedPack(pairId)

  /** Someone at `stage` who used only what is open there, without checks or generated texts. */
  const withContentOf = (stage: number, overrides: Partial<ProgressionInput> = {}) => {
    const tier = tierOfStage(stage)
    const passages = seed.passages.filter(({ fromStage = 1 }) => fromStage <= stage)
    return snapshot({
      pack,
      foundationCards: seed.foundations,
      foundations: seed.foundations.map(({ id }) => makeFoundation(id, 'mastered', pairId)),
      letters: pack.scriptSystem.symbols.map(({ id }) => ({
        id,
        pairId,
        status: 'mastered',
        attempts: 5,
        correctCount: 5,
        recentOutcomes: [],
        updatedAtIso: automatedIso,
      })),
      hvptStats: Object.fromEntries(seed.hvpt.pairs.map(({ id }) => [id, { attempts: 40, correct: 40 }])),
      units: seed
        .createUnits(START)
        .filter((unit) => (unit.tier ?? 1) <= tier)
        .map((unit) => ({ ...unit, firstAutomatedIso: automatedIso })),
      patterns: seed.patterns
        .filter((pattern) => (pattern.tier ?? 1) <= tier)
        .map(({ id }) => makePattern({ id, pairId, firstAutomatedIso: automatedIso })),
      passages,
      probes: [
        makeProbe({
          pairId,
          unseenReadingSpeed: fastSpeed,
          meanLengthOfRun: 11,
          semanticMeanRtMs: 780,
          semanticCvrt: 0.25,
        }),
      ],
      sessions: Array.from({ length: 30 }, (_, i) =>
        makeSession(i, {
          pairId,
          completedBlocks: ['reading', 'speaking', passageBlock(passages[i % passages.length]!.id)],
        }),
      ),
      ...overrides,
    })
  }

  it.each(Array.from({ length: 11 }, (_, i) => i + 1))(
    'stage %i opens the content that the next one takes',
    (stage) => {
      expect(withContentOf(stage).currentStage).toBeGreaterThan(stage)
    },
  )

  it('ends at stage 12, which still has to be earned in every track', () => {
    expect(withContentOf(12)).toMatchObject({ currentStage: 12, nextStage: null })
    const slower = [makeProbe({ pairId, unseenReadingSpeed: slowSpeed, meanLengthOfRun: 11 })]
    expect(withContentOf(12, { probes: slower }).blockingTracks).toEqual(['reading'])
    const halting = [makeProbe({ pairId, unseenReadingSpeed: fastSpeed, meanLengthOfRun: 5 })]
    expect(withContentOf(12, { probes: halting }).blockingTracks).toEqual(['speaking'])
    expect(withContentOf(12, { patterns: [] }).blockingTracks).toEqual(['patterns'])
    expect(withContentOf(12, { units: [], probes: slower }).blockingTracks).toContain('vocabulary')
  })

  it('asks for more automated words at every stage, and never for more than the pack has', () => {
    const goals = pack.stages.map((_, i) =>
      automatedWordsGoal(pack, { nextStageDef: pack.stages[i + 1] ?? null }),
    )
    expect(goals).toEqual([...goals].sort((a, b) => a - b))
    expect(goals[0]).toBeLessThan(10)
    expect(goals[11]).toBe(60)
    expect(goals[11]).toBeLessThanOrEqual(seed.createUnits(START).length)
    expect(automatedWordsGoal(pack, withContentOf(12))).toBe(60)
  })
})
