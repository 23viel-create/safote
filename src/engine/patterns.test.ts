import { describe, expect, it } from 'vitest'
import {
  applyPatternReview,
  createPatternProgress,
  evaluateChunkSlot,
  fillFrame,
  markPatternIntroduced,
  selectPatterns,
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
