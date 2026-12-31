import { describe, expect, it } from 'vitest'
import { REACTIONS_PER_STATE, createReactionPicker, endingOf, pickReaction } from './mascotReactions'

describe('reactions', () => {
  it('never come twice in a row, also when chance would have it so, and all of them come', () => {
    let seed = 5
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (const chance of [random, () => 0, () => 0.999_999]) {
      const picker = createReactionPicker(chance)
      const picks = Array.from({ length: 400 }, () => picker.next('happy'))
      expect(picks.every((pick, i) => pick !== picks[i - 1])).toBe(true)
      expect(picks.every((pick) => pick >= 0 && pick < REACTIONS_PER_STATE)).toBe(true)
      if (chance === random) expect(new Set(picks).size).toBe(REACTIONS_PER_STATE)
    }
  })
  it('are remembered for each state on its own', () => {
    const picker = createReactionPicker(() => 0)
    expect([picker.next('happy'), picker.next('miss_encourage'), picker.next('happy')]).toEqual([0, 0, 1])
  })
  it('leave no choice when there is only one', () => {
    expect(pickReaction(1, 0, 0.5)).toBe(0)
  })
})

describe('endingOf', () => {
  const outcome = { hasProgress: true, isEarned: true, answered: 10, correct: 7, isVerified: false }
  it('celebrates progress with fireworks from 70% on', () => {
    expect(endingOf(outcome)).toEqual({ mood: 'celebrate', hasFireworks: true })
    expect(endingOf({ ...outcome, correct: 6 })).toEqual({ mood: 'happy', hasFireworks: false })
  })
  it('celebrates verified reading or speaking without a score', () => {
    expect(endingOf({ ...outcome, answered: 0, correct: 0 })).toEqual({ mood: 'happy', hasFireworks: false })
    expect(endingOf({ ...outcome, answered: 3, correct: 1, isVerified: true }).hasFireworks).toBe(true)
  })
  it('consoles only when nothing rose at all, and never with fireworks', () => {
    for (const correct of [0, 10]) {
      expect(endingOf({ ...outcome, correct, hasProgress: false, isVerified: true })).toEqual({ mood: 'sad_encourage', hasFireworks: false })
    }
  })
  it('stays calm when everything was skipped', () => {
    expect(endingOf({ ...outcome, isEarned: false, hasProgress: false })).toEqual({ mood: 'idle_guide', hasFireworks: false })
  })
})
