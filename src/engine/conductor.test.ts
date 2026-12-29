import { describe, expect, it } from 'vitest'
import {
  type DailyPlanInput,
  buildDailyPlan,
  buildTrackSession,
  foundationBlock,
  soundReason,
} from './conductor'
import { createFsrsState } from './fsrs'
import { type ProgressionSnapshot, computeProgressionSnapshot } from './levels'
import { passageBlock } from './passageOrder'
import { createPatternProgress } from './patterns'
import {
  START,
  daysAfterStart,
  makeFoundation,
  makePassage,
  makePattern,
  makeProbe,
  makeSession,
  makeUnit,
} from './testFixtures'
import { TEST_CARDS, TEST_PACK } from './testPack'
import type { SessionMode, TrackId } from './types'

const reviewed = (day: number, stability: number) => ({
  ...createFsrsState(),
  difficulty: 5,
  stability,
  activeStability: stability,
  lastReviewIso: daysAfterStart(day).toISOString(),
  reps: 3,
})
const NOW = daysAfterStart(3)
/** Reading and speaking meet stage 2 exactly. */
const baseline = makeProbe({ unseenReadingSpeed: 95, meanLengthOfRun: 3 })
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

/** Stage 1, where only words are missing for stage 2. */
function inputOf(overrides: Partial<DailyPlanInput> = {}): DailyPlanInput {
  const data = {
    pack: TEST_PACK,
    foundationCards: [],
    foundations: [],
    letters: [],
    assessment: null,
    units: [...newUnits, ...freshUnits],
    patterns: [masteredPattern],
    hvptStats: {},
    passages: [makePassage('p1'), makePassage('p2')],
    probes: [baseline],
    sessions: [],
    now: NOW,
    ...overrides,
  }
  return { ...data, progression: overrides.progression ?? computeProgressionSnapshot(data) }
}
const plan = (overrides?: Partial<DailyPlanInput>) => buildDailyPlan(inputOf(overrides))
const automated = (count: number) =>
  Array.from({ length: count }, (_, i) =>
    makeUnit({ id: `w${i}`, fsrs: reviewed(3, 30), firstAutomatedIso: START.toISOString() }),
  )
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

  it('then the track that holds the next stage back', () => {
    expect(plan()).toMatchObject({ focus: 'words', focusTrack: 'vocabulary' })
    const words = automated(2)
    expect(plan({ units: words, patterns: [newPattern] })).toMatchObject({
      focus: 'patterns',
      focusTrack: 'patterns',
      headlineL1: 'headline patterns',
    })
    const reading = plan({ units: words, probes: [makeProbe({ meanLengthOfRun: 3 })] })
    expect(reading).toMatchObject({ focus: 'reading', focusTrack: 'reading' })
    const speaking = plan({ units: words, probes: [makeProbe({ unseenReadingSpeed: 95 })] })
    expect(speaking).toMatchObject({ focus: 'speaking', focusTrack: 'speaking' })
  })

  it('tells the wording what blocks, and which track is ahead', () => {
    const contexts: unknown[] = []
    const { coachCopy } = TEST_PACK
    const pack = {
      ...TEST_PACK,
      coachCopy: {
        ...coachCopy,
        focus: {
          ...coachCopy.focus,
          speaking: (context: unknown) => {
            contexts.push(context)
            return { headlineL1: '', rationaleL1: '' }
          },
        },
      },
    }
    plan({ pack, units: automated(2), probes: [makeProbe({ unseenReadingSpeed: 125 })] })
    expect(contexts).toEqual([
      {
        nextStage: 2,
        dueCount: 0,
        blocking: { titleL1: 'speaking', level: 0, requiredLevel: 1 },
        // Its third level is above the cap of stage 1, which is what stage 3 takes.
        ahead: { titleL1: 'reading', stage: 3 },
        cardTitleL1: null,
      },
    ])
  })

  it('opens with a foundation card, and takes turns with patterns', () => {
    const data = { units: automated(2), patterns: [newPattern], foundationCards: TEST_CARDS }
    const first = plan(data)
    expect(first).toMatchObject({ focus: 'foundations', focusTrack: 'patterns' })
    expect(first.headlineL1).toBe('headline card grammar-1')
    expect(first.sessions.micro.foundation).toEqual({ cardId: 'grammar-1', reasonL1: 'card for 2' })
    const afterCard = { ...data, foundations: [makeFoundation('grammar-1')] }
    // The card alone met stage 2, so a fuller stage 3 is what counts now.
    expect(computeProgressionSnapshot({ ...inputOf(afterCard), letters: [] }).currentStage).toBe(2)
    expect(buildTrackSession(inputOf(afterCard), 'patterns')!.steps[0]!.kind).toBe('patterns')
  })

  it('names the stage that a track really leads to', () => {
    // Letters only count from stage 3 on.
    const session = buildTrackSession(inputOf({ foundationCards: TEST_CARDS }), 'letters_sounds')
    expect(session!.foundation).toEqual({ cardId: 'letters-1', reasonL1: 'card for 3' })
  })

  it('takes up a sound pair that keeps being confused, and opens with it', () => {
    const hvptStats = {
      good: { attempts: 20, correct: 19 },
      weak: { attempts: 10, correct: 3 },
      unproven: { attempts: 2, correct: 0 },
    }
    const result = plan({ hvptStats, units: automated(1) })
    expect(result.focus).toBe('sounds')
    expect(result.sessions.micro.leadContrastId).toBe('weak')
    expect(soundReason(TEST_PACK, hvptStats, 'weak')).toBe('sound weak')
    expect(soundReason(TEST_PACK, hvptStats, 'unproven')).toBe('sound rotation')
  })

  it('rotates away from what was practiced last', () => {
    const sessions = [makeSession(2, { completedBlocks: ['patterns'] })]
    const started = makeUnit({ fsrs: reviewed(3, 30) })
    const data = { units: [started], patterns: [newPattern] }
    expect(plan(data).focus).toBe('patterns')
    expect(plan({ ...data, sessions }).focusTrack).toBe('vocabulary')
  })

  it('counts a card towards the track it belongs to', () => {
    const sessions = [makeSession(2, { completedBlocks: [foundationBlock('grammar-1')] })]
    const data = {
      units: [makeUnit({ fsrs: reviewed(3, 30) })],
      patterns: [newPattern],
      foundationCards: TEST_CARDS,
      foundations: [makeFoundation('grammar-1', 'studied')],
    }
    expect(plan(data).focusTrack).toBe('patterns')
    expect(plan({ ...data, sessions }).focusTrack).toBe('vocabulary')
  })

  it('falls back to reading volume at the top of the scale', () => {
    const data = { units: automated(1), patterns: [], probes: [baseline] }
    const progression = computeProgressionSnapshot({ ...inputOf(data), letters: [] })
    const top: ProgressionSnapshot = {
      ...progression,
      currentStage: 12,
      nextStage: null,
      blockingTracks: [],
      tracks: progression.tracks.map((track) => ({ ...track, isBlockingNextStage: false })),
    }
    expect(plan({ ...data, progression: top }).focus).toBe('reading')
  })
})

describe('a session for one track', () => {
  const session = (trackId: TrackId, overrides?: Partial<DailyPlanInput>) =>
    buildTrackSession(inputOf(overrides), trackId)
  const steps = (trackId: TrackId, overrides?: Partial<DailyPlanInput>) =>
    session(trackId, overrides)?.steps.map(({ kind }) => kind)

  it('contains only what belongs to the track', () => {
    expect(steps('letters_sounds')).toEqual(['words'])
    expect(session('letters_sounds')).toMatchObject({ units: [], hvptTrials: 10 })
    expect(session('vocabulary')).toMatchObject({ hvptTrials: 0, foundation: null })
    expect(session('vocabulary')!.units.length).toBeGreaterThan(0)
    expect(steps('patterns', { patterns: [newPattern] })).toEqual(['patterns'])
    expect(steps('reading')).toEqual(['reading'])
    expect(steps('speaking')).toEqual(['shadowing', 'speaking'])
  })

  it('stops at the lookahead cap, and an open track never does', () => {
    // Without a pattern this is stage 1, which opens words up to level 4.
    const words = (count: number) => ({
      units: [...automated(count), ...newUnits],
      patterns: [newPattern],
    })
    expect(session('vocabulary', words(3))).not.toBeNull()
    expect(session('vocabulary', words(4))).toBeNull()
    const foundations = TEST_CARDS.map(({ id }) => makeFoundation(id))
    expect(
      session('letters_sounds', { foundationCards: TEST_CARDS, foundations }),
    ).not.toBeNull()
  })

  it('is not offered without content', () => {
    expect(session('patterns', { patterns: [] })).toBeNull()
    expect(session('vocabulary', { units: [] })).toBeNull()
    expect(session('reading', { passages: [] })).toBeNull()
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

  it('puts a card first, and lets it fill a short session', () => {
    const data = { units: automated(2), patterns: [newPattern], foundationCards: TEST_CARDS }
    expect(kinds('micro', data)).toEqual(['foundation'])
    expect(kinds('full', data)).toEqual([
      'foundation',
      'words',
      'reading',
      'shadowing',
      'patterns',
      'speaking',
    ])
    expect(kinds('receptive_only', data)).toEqual(['reading'])
  })

  it('lets a short session deliver a speaking focus, on the best-known story', () => {
    const sessions = [makeSession(1, { completedBlocks: [passageBlock('p2')] })]
    const { focus, sessions: planned } = plan({
      units: automated(2),
      probes: [makeProbe({ unseenReadingSpeed: 95 })],
      sessions,
    })
    expect(focus).toBe('speaking')
    expect(planned.micro.steps.map(({ kind }) => kind)).toEqual(['shadowing'])
    expect(planned.micro.passage?.passageId).toBe('p2')
    expect(planned.full.passage?.passageId).toBe('p1')
  })

  it('keeps a calm day receptive, whatever the focus', () => {
    const { receptive_only } = plan({ patterns: [newPattern] }).sessions
    expect(receptive_only.steps.map(({ kind }) => kind)).toEqual(['reading'])
    expect(receptive_only.units).toEqual([])
    expect(receptive_only.patterns).toEqual([])
  })

  it('gives a short session a pattern only when patterns are the focus', () => {
    expect(kinds('micro', { units: automated(2), patterns: [newPattern] })).toEqual(['words', 'patterns'])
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
