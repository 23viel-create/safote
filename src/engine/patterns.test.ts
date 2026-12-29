import { describe, expect, it } from 'vitest'
import {
  CALL_LATENCY_GOAL_MS,
  CALL_LATENCY_START_MS,
  applyCallResponse,
  applyPatternReview,
  createPatternProgress,
  evaluateChunkSlot,
  fillFrame,
  latencyTargetOf,
  markPatternIntroduced,
  scoreCallResponse,
  selectPatterns,
  tightenLatencyTarget,
} from './patterns'
import { START, daysAfterStart, makePattern } from './testFixtures'
import type { SentencePatternProgress } from './types'

const answer = (pattern: SentencePatternProgress, day: number, isCorrect: boolean, count = 1) => {
  let current = pattern
  for (let i = 0; i < count; i++) {
    current = applyPatternReview(current, isCorrect ? 'good' : 'again', {
      now: daysAfterStart(day),
      isCorrect,
    })
  }
  return current
}

describe('Errorless Pattern Intro gate', () => {
  it('rejects an active review before the intro', () => {
    const fresh = createPatternProgress('p1', 'xx-yy')
    expect(() => answer(fresh, 0, true)).toThrow('Errorless Intro')
  })

  it('records the intro once, without a review or an outcome', () => {
    const introduced = markPatternIntroduced(createPatternProgress('p1', 'xx-yy'), START)
    expect(introduced).toMatchObject({
      introducedAtIso: START.toISOString(),
      stage: 'declarative',
      recentOutcomes: [],
      fsrs: { reps: 0, lastReviewIso: null },
    })
    expect(markPatternIntroduced(introduced, daysAfterStart(3))).toBe(introduced)
    expect(answer(introduced, 0, true).fsrs.reps).toBe(1)
  })
})

describe('mastery transitions', () => {
  it('needs correct answers on separate days, not only many of them', () => {
    const oneSitting = answer(makePattern(), 0, true, 20)
    expect(oneSitting.stage).toBe('declarative')
    expect(oneSitting.firstAutomatedIso).toBeNull()

    const later = answer(oneSitting, 4, true)
    expect(later.stage).toBe('automated')
    expect(later.firstAutomatedIso).toBe(daysAfterStart(4).toISOString())
  })

  it('needs a full window of accurate answers', () => {
    const spaced = answer(answer(makePattern(), 0, true, 4), 4, true, 4)
    expect(spaced.fsrs.stability).toBeGreaterThan(7)
    expect(spaced.stage).toBe('declarative')
    expect(answer(spaced, 4, true, 2).stage).toBe('automated')
  })

  it('is demoted by a lapse, but keeps the first achievement', () => {
    const automated = answer(answer(makePattern(), 0, true, 10), 4, true)
    const lapsed = answer(automated, 10, false)
    expect(lapsed.stage).toBe('declarative')
    expect(lapsed.firstAutomatedIso).toBe(automated.firstAutomatedIso)
    expect(lapsed.fsrs.lapses).toBe(1)
    expect(lapsed.fsrs.stability).toBeLessThan(automated.fsrs.stability)

    const regained = answer(answer(lapsed, 11, true, 2), 25, true, 2)
    expect(regained.firstAutomatedIso).toBe(automated.firstAutomatedIso)
  })

  it('treats a wrong answer as a lapse whatever the rating', () => {
    const now = daysAfterStart(1)
    const start = answer(makePattern(), 0, true)
    expect(applyPatternReview(start, 'good', { now, isCorrect: false })).toEqual(
      applyPatternReview(start, 'again', { now, isCorrect: false }),
    )
  })
})

describe('chunk-slot evaluation', () => {
  const variants = [
    ["doesn't depend", 'on'],
    ['does not depend', 'on'],
  ]

  it.each([
    [["doesn't depend", 'on'], true],
    [['  DOESN’T   depend ', 'On.'], true],
    [['does not depend', 'on'], true],
    [["doesn't depend", 'in'], false],
    [['doesnt depend', 'on'], false],
    [['on', "doesn't depend"], false],
    [["doesn't depend"], false],
    [['', ''], false],
  ])('%j -> %s', (fills, isCorrect) => {
    expect(evaluateChunkSlot(fills, variants).isCorrect).toBe(isCorrect)
  })

  it('does not combine two variants', () => {
    const accepted = [
      ['There is', 'one'],
      ['There are', 'two'],
    ]
    expect(evaluateChunkSlot(['There is', 'two'], accepted).isCorrect).toBe(false)
  })

  it('corrects towards the closest variant, slot by slot', () => {
    expect(evaluateChunkSlot(['does not depend', 'in'], variants)).toEqual({
      isCorrect: false,
      expected: ['does not depend', 'on'],
      slotResults: [true, false],
    })
  })

  it('fills a frame in order', () => {
    expect(fillFrame('It ___ on ___.', ['depends', 'you'])).toBe('It depends on you.')
    expect(fillFrame('It ___ on ___.', ['depends'])).toBe('It depends on ___.')
  })
})

describe('selectPatterns', () => {
  const now = daysAfterStart(10)
  const due = answer(makePattern({ id: 'due' }), 0, true)
  const fresh = [createPatternProgress('new-1', 'xx-yy'), createPatternProgress('new-2', 'xx-yy')]
  const learning = answer(answer(makePattern({ id: 'learning' }), 4, true), 10, true)
  const automated = { ...answer(makePattern({ id: 'done' }), 10, true), stage: 'automated' as const }

  it('puts due patterns first, then one new one, then those still being learned', () => {
    const selected = selectPatterns([automated, learning, ...fresh, due], now, 5)
    expect(selected.map(({ pattern }) => pattern.id)).toEqual(['due', 'new-1', 'learning'])
    expect(selected.map(({ needsIntro }) => needsIntro)).toEqual([false, true, false])
  })

  it('leaves automatic patterns alone until they are due', () => {
    expect(selectPatterns([automated], now, 3)).toEqual([])
    expect(selectPatterns([automated], daysAfterStart(60), 3)).toHaveLength(1)
  })
})

describe('call and response', () => {
  const reply = (latencyMs: number | null, isCorrect = true) => ({ latencyMs, isCorrect })

  it('rates a reply by its latency, once the learner says it was right', () => {
    expect(scoreCallResponse(reply(600), 2500)).toEqual({ rating: 'easy', isWithinTarget: true })
    expect(scoreCallResponse(reply(1500), 2500)).toEqual({ rating: 'good', isWithinTarget: true })
    expect(scoreCallResponse(reply(2600), 2500)).toEqual({ rating: 'hard', isWithinTarget: false })
    expect(scoreCallResponse(reply(null), 2500)).toEqual({ rating: 'hard', isWithinTarget: false })
    expect(scoreCallResponse(reply(300, false), 2500).rating).toBe('again')
    // Joining in before the call has ended.
    expect(scoreCallResponse(reply(-40), 800)).toEqual({ rating: 'easy', isWithinTarget: true })
  })

  it('starts at 2500 ms and tightens to 800 ms, never below', () => {
    let target = latencyTargetOf(makePattern())
    expect(target).toBe(CALL_LATENCY_START_MS)
    const targets = Array.from({ length: 8 }, () => (target = tightenLatencyTarget(target)))
    expect(targets).toEqual([2000, 1600, 1280, 1024, 819, 800, 800, 800])
  })

  it('tightens only after a correct reply in time, and never loosens', () => {
    const start = makePattern({ latencyTargetMs: 1600, bestLatencyMs: 900 })
    const after = (latencyMs: number | null, isCorrect = true) =>
      applyCallResponse(start, reply(latencyMs, isCorrect), START)
    expect(after(1200)).toMatchObject({ latencyTargetMs: 1280, bestLatencyMs: 900 })
    expect(after(700)).toMatchObject({ latencyTargetMs: 1280, bestLatencyMs: 700 })
    expect(after(2000)).toMatchObject({ latencyTargetMs: 1600, bestLatencyMs: 900 })
    expect(after(300, false)).toMatchObject({ latencyTargetMs: 1600, bestLatencyMs: 900 })
    expect(after(null)).toMatchObject({ latencyTargetMs: 1600, bestLatencyMs: 900 })
    expect(applyCallResponse(makePattern(), reply(null), START)).not.toHaveProperty('bestLatencyMs')
  })

  it('needs the intro first', () => {
    const fresh = createPatternProgress('p1', 'xx-yy')
    expect(() => applyCallResponse(fresh, reply(500), START)).toThrow('Errorless Intro')
  })

  it('becomes automatic only at the final target', () => {
    const practise = (latencyMs: number) => {
      let pattern = makePattern()
      for (const day of [0, 0, 0, 0, 4, 4, 4, 4, 14, 14, 14, 14]) {
        pattern = applyCallResponse(pattern, reply(latencyMs), daysAfterStart(day))
      }
      return pattern
    }
    expect(practise(1500)).toMatchObject({ stage: 'declarative', firstAutomatedIso: null })
    expect(practise(1500).latencyTargetMs).toBeGreaterThan(CALL_LATENCY_GOAL_MS)
    expect(practise(600)).toMatchObject({
      stage: 'automated',
      latencyTargetMs: CALL_LATENCY_GOAL_MS,
    })
  })

  it('takes a share of the room for patterns, so that several fit', () => {
    const patterns = ['a', 'b', 'c', 'd'].map((id) => createPatternProgress(id, 'xx-yy'))
    const pick = (cost: number) => selectPatterns(patterns, START, 1, 3, () => cost).length
    expect(pick(1 / 3)).toBe(3)
    expect(pick(1)).toBe(1)
  })
})

it('forgives marks that the script allows to leave out', () => {
  const accepted = [['بدّي']]
  expect(evaluateChunkSlot(['بدي'], accepted).isCorrect).toBe(false)
  expect(evaluateChunkSlot(['بدي'], accepted, '\u0651').isCorrect).toBe(true)
  expect(evaluateChunkSlot(['بدّك'], accepted, '\u0651').isCorrect).toBe(false)
})
