import { describe, expect, it } from 'vitest'
import { type DailyPlanInput, buildDailyPlan, soundReason } from './conductor'
import { createFsrsState } from './fsrs'
import { computeLevelSnapshot } from './levels'
import { passageBlock } from './passageOrder'
import { createPatternProgress } from './patterns'
import {
  START,
  daysAfterStart,
  makePassage,
  makePattern,
  makeProbe,
  makeSession,
  makeUnit,
} from './testFixtures'
import { TEST_PACK } from './testPack'
import type { SessionMode } from './types'

const reviewed = (day: number, stability: number) => ({
  ...createFsrsState(),
  difficulty: 5,
  stability,
  activeStability: stability,
  lastReviewIso: daysAfterStart(day).toISOString(),
  reps: 3,
})
const NOW = daysAfterStart(3)
/** Level 1, with everything for level 2 still open. */
const baseline = makeProbe({
  unseenReadingSpeed: 95,
  semanticMeanRtMs: 1210,
  semanticCvrt: 0.41,
  meanLengthOfRun: 3,
})
const newUnits = ['a', 'b', 'c'].map((id) =>
  makeUnit({ id, introducedAtIso: null, stage: 'target_i_plus_1' }),
)
const freshUnits = Array.from({ length: 6 }, (_, i) =>
  makeUnit({ id: `f${i}`, fsrs: reviewed(3, 30), transferTrapTag: 'trap' }),
)
const masteredPattern = makePattern({
  id: 'done',
  stage: 'automated',
  fsrs: reviewed(3, 30),
  firstAutomatedIso: START.toISOString(),
})

function plan(overrides: Partial<DailyPlanInput> = {}) {
  const data = {
    pack: TEST_PACK,
    units: [...newUnits, ...freshUnits],
    patterns: [masteredPattern],
    hvptStats: {},
    passages: [makePassage('p1'), makePassage('p2')],
    probes: [baseline],
    sessions: [],
    now: NOW,
    ...overrides,
  }
  return buildDailyPlan({ ...data, levelSnapshot: computeLevelSnapshot(data), ...overrides })
}
const dueUnits = Array.from({ length: 6 }, (_, i) =>
  makeUnit({ id: `d${i}`, fsrs: reviewed(-30, 3) }),
)
const newPattern = createPatternProgress('new', 'xx-yy')
const kinds = (mode: SessionMode, overrides?: Partial<DailyPlanInput>) =>
  plan(overrides).sessions[mode].steps.map(({ kind }) => kind)

describe('focus', () => {
  it('puts a backlog of overdue reviews before everything else', () => {
    const result = plan({
      units: [...dueUnits, ...newUnits],
      patterns: [newPattern],
      now: daysAfterStart(9),
    })
    expect(result.focus).toBe('reviews')
    expect(result.rationaleL1).toBe('rationale reviews 2 6')
    expect(result.sessions.micro.units[0]!.reasonL1).toBe('unit due')
  })

  it('then a weekly probe that is due', () => {
    expect(plan({ now: daysAfterStart(6), patterns: [newPattern] }).focus).toBe('patterns')
    expect(plan({ now: daysAfterStart(7), patterns: [newPattern] }).focus).toBe('probe')
  })

  it('asks for a skipped first check only after a few sessions', () => {
    const sessions = [0, 1, 2].map((day) => makeSession(day))
    expect(plan({ probes: [], sessions: sessions.slice(0, 2) }).focus).not.toBe('probe')
    expect(plan({ probes: [], sessions }).focus).toBe('probe')
  })

  it('then the patterns that block the next level', () => {
    const result = plan({ patterns: [newPattern] })
    expect(result.focus).toBe('patterns')
    expect(result.headlineL1).toBe('headline patterns')
  })

  it('names the level that patterns really lead to', () => {
    // Level 1 does not ask for any pattern.
    const result = plan({ patterns: [newPattern], probes: [] })
    expect(result.focus).toBe('patterns')
    expect(result.rationaleL1).toBe('rationale patterns 2 0')
    expect(result.sessions.full.patterns[0]!.reasonL1).toBe('bridge to 2')
  })

  it('then the widest gap towards the next level', () => {
    expect(plan().focus).toBe('words')
    const automated = Array.from({ length: 2 }, (_, i) =>
      makeUnit({ id: `w${i}`, fsrs: reviewed(3, 30), firstAutomatedIso: START.toISOString() }),
    )
    const slowReader = { ...baseline, unseenReadingSpeed: 81 }
    expect(plan({ units: automated, probes: [slowReader] }).focus).toBe('reading')
    const slowAccess = { ...baseline, semanticMeanRtMs: 1490, semanticCvrt: 0.9 }
    expect(plan({ units: automated, probes: [slowAccess] }).focus).toBe('retrieval')
  })

  it('takes up a sound pair that keeps being confused, and opens with it', () => {
    const hvptStats = {
      good: { attempts: 20, correct: 19 },
      weak: { attempts: 10, correct: 3 },
      unproven: { attempts: 2, correct: 0 },
    }
    const automated = [makeUnit({ firstAutomatedIso: START.toISOString() })]
    const result = plan({ hvptStats, units: automated })
    expect(result.focus).toBe('sounds')
    expect(result.sessions.micro.leadContrastId).toBe('weak')
    expect(soundReason(TEST_PACK, hvptStats, 'weak')).toBe('sound weak')
    expect(soundReason(TEST_PACK, hvptStats, 'unproven')).toBe('sound rotation')
  })

  it('rotates away from what was practiced last', () => {
    const sessions = [makeSession(2, { completedBlocks: ['patterns'] })]
    expect(plan({ patterns: [newPattern] }).focus).toBe('patterns')
    expect(plan({ patterns: [newPattern], sessions }).focus).toBe('words')
  })

  it('falls back to reading volume at the top of the scale', () => {
    const data = { units: [], patterns: [], probes: [baseline] }
    const top = {
      ...computeLevelSnapshot({ ...data, pack: TEST_PACK, sessions: [], now: NOW }),
      currentLevel: 5 as const,
      nextLevel: null,
    }
    expect(plan({ ...data, levelSnapshot: top }).focus).toBe('reading')
  })
})

describe('sessions', () => {
  it('weaves the pattern bridge into a full session, right before speaking', () => {
    expect(kinds('full', { patterns: [newPattern] })).toEqual([
      'words',
      'reading',
      'shadowing',
      'patterns',
      'speaking',
    ])
    expect(kinds('full')).toEqual(['words', 'reading', 'shadowing', 'speaking'])
  })

  it('keeps a calm day receptive, whatever the focus', () => {
    const { receptive_only } = plan({ patterns: [newPattern] }).sessions
    expect(receptive_only.steps.map(({ kind }) => kind)).toEqual(['reading'])
    expect(receptive_only.units).toEqual([])
    expect(receptive_only.patterns).toEqual([])
  })

  it('gives a short session a pattern only when patterns are the focus', () => {
    expect(kinds('micro', { patterns: [newPattern] })).toEqual(['words', 'patterns'])
    expect(kinds('micro')).toEqual(['words'])
  })

  it('makes room for the bridge by drilling fewer words', () => {
    const units = Array.from({ length: 30 }, (_, i) => makeUnit({ id: `u${i}` }))
    const without = plan({ units }).sessions.full
    const withBridge = plan({ units, patterns: [newPattern] }).sessions.full
    expect(withBridge.units.length).toBeLessThan(without.units.length)
  })

  it('gives every selected item a reason', () => {
    const { sessions } = plan({ patterns: [newPattern, makePattern({ fsrs: reviewed(-20, 3) })] })
    const { full } = sessions
    const reasons = [...full.units, ...full.patterns, full.passage!].map((item) => item.reasonL1)
    expect(reasons.length).toBeGreaterThan(5)
    expect(reasons.every((reason) => reason.trim() !== '')).toBe(true)
    expect(full.patterns).toEqual([
      { patternId: 'p1', needsIntro: false, reasonL1: 'pattern due' },
      { patternId: 'new', needsIntro: true, reasonL1: 'bridge to 2' },
    ])
    expect(new Set(full.units.map(({ reasonL1 }) => reasonL1))).toEqual(
      new Set(['unit trap', 'unit new']),
    )
  })

  it('says whether the story is new', () => {
    const read = (id: string, day: number) =>
      makeSession(day, { completedBlocks: ['reading', passageBlock(id)] })
    expect(plan({ sessions: [read('p1', 1)] }).sessions.full.passage).toEqual({
      passageId: 'p2',
      reasonL1: 'passage new',
    })
    expect(
      plan({ sessions: [read('p1', 1), read('p2', 2)] }).sessions.full.passage?.reasonL1,
    ).toBe('passage again')
  })

  it('is deterministic and ignores other language pairs', () => {
    expect(plan()).toEqual(plan())
    const foreign = makeUnit({ id: 'foreign', pairId: 'xx-zz', fsrs: reviewed(-30, 1) })
    const foreignPattern = createPatternProgress('foreign', 'xx-zz')
    expect(
      plan({ units: [foreign, ...newUnits, ...freshUnits], patterns: [foreignPattern, masteredPattern] }),
    ).toEqual(plan())
  })
})
