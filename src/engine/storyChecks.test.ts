import { describe, expect, it } from 'vitest'
import {
  findUnitWords,
  gradeStory,
  isMeaningChosen,
  isSentenceLocated,
  isWordFound,
  minPassMs,
  selectWordHunt,
  splitStoryWords,
} from './storyChecks'
import { START, THRESHOLDS, makeUnit } from './testFixtures'

const pack = {
  tokenize: (text: string) => text.match(/[\p{L}\p{M}]+/gu) ?? [],
  lemmatize: (token: string) => token.toLowerCase().replace(/s$/, ''),
}
const phrases = [
  { text: 'The old dogs', unitIds: ['dog'] },
  { text: 'wake up early.', unitIds: ['wake-up', 'early'] },
  { text: 'A dog, up there!', unitIds: ['dog'] },
]
const unit = (id: string, text: string, overrides = {}) => makeUnit({ id, text, ...overrides })
const DOG = unit('dog', 'dog')
const WAKE = unit('wake-up', 'wake up')
const EARLY = unit('early', 'early')
const meaning = (id: string) => `meaning of ${id}`
const fsrs = (stability: number) => ({ ...DOG.fsrs, stability })
const pick = (units: (typeof DOG)[], meaningOf: (id: string) => string | undefined = meaning) =>
  selectWordHunt(phrases, units, pack, meaningOf)

describe('splitStoryWords', () => {
  it('keeps every sign, and numbers the words through the story', () => {
    const { parts, lemmas, phraseOf } = splitStoryWords(phrases, pack)
    expect(parts.map((list) => list.map(({ text }) => text).join(''))).toEqual(phrases.map(({ text }) => text))
    expect(parts[1]!.filter(({ word }) => word !== null).map(({ word }) => word)).toEqual([3, 4, 5])
    expect(lemmas).toHaveLength(10)
    expect(phraseOf).toEqual([0, 0, 0, 1, 1, 1, 2, 2, 2, 2].slice(0, 10))
  })
  it('uses the words of a script without spaces', () => {
    const tokens = [{ surface: '我' }, { surface: '学生' }, { surface: '。' }]
    const { parts } = splitStoryWords([{ text: '我学生。', tokens }], pack)
    expect(parts[0]!.map(({ word }) => word)).toEqual([0, 1, null])
  })
})

describe('findUnitWords', () => {
  const story = splitStoryWords(phrases, pack)
  it('finds every form of a word, and all words of a phrase', () => {
    expect(findUnitWords(story, 'dog', pack)).toEqual([2, 7])
    expect(findUnitWords(story, 'wake up', pack)).toEqual([3, 4])
    expect(findUnitWords(story, 'cat', pack)).toEqual([])
    expect(findUnitWords(story, 'dogs wake', pack)).toEqual([])
  })
})

describe('selectWordHunt', () => {
  it('prefers a word not met yet, then the weakest, and leaves what is automated to the end', () => {
    const weak = { ...DOG, fsrs: fsrs(2) }
    const strong = { ...WAKE, fsrs: fsrs(9) }
    expect(pick([weak, strong, { ...EARLY, introducedAtIso: null }])?.unitId).toBe('early')
    expect(pick([strong, weak])?.unitId).toBe('dog')
    const automated = { ...EARLY, stage: 'automated' as const, firstAutomatedIso: START.toISOString() }
    expect(pick([automated, strong])?.unitId).toBe('wake-up')
    expect(pick([automated])?.unitId).toBe('early')
  })
  it('prefers the harder of two equals, and then the first in the text', () => {
    const units = [DOG, WAKE, EARLY]
    expect(pick(units)?.unitId).toBe('dog')
    expect(pick([DOG, WAKE, { ...EARLY, tier: 3 }])?.unitId).toBe('early')
    expect(pick([...units].reverse())).toEqual(pick(units))
  })
  it('accepts every word that has the meaning asked for', () => {
    expect(pick([DOG, EARLY], () => 'same')?.words).toEqual([2, 5, 7])
    const hunt = pick([DOG])!
    expect([isWordFound(hunt, 7), isWordFound(hunt, 5)]).toEqual([true, false])
  })
  it('avoids a word that two units with different meanings claim', () => {
    const units = [{ ...DOG, tier: 3 as const }, { ...unit('hound', 'dogs'), tier: 3 as const }, WAKE]
    const both = phrases.map((phrase) => ({ ...phrase, unitIds: [...phrase.unitIds, 'hound'] }))
    expect(selectWordHunt(both, units, pack, meaning)?.unitId).toBe('wake-up')
    expect(selectWordHunt(both, units.slice(0, 2), pack, meaning)?.unitId).toBe('dog')
  })
  it('asks nothing when no word of the story can be asked for', () => {
    expect(pick([unit('dog', 'cat')])).toBeNull()
    expect(pick([DOG], () => undefined)).toBeNull()
    expect(pick([])).toBeNull()
  })
})

describe('grading', () => {
  it('compares positions', () => {
    expect([2, 3].map((i) => isSentenceLocated({ correctSentenceIndex: 2 }, i))).toEqual([true, false])
    expect([0, 1].map((i) => isMeaningChosen({ correctIndex: 1 }, i))).toEqual([false, true])
  })
  it('needs all three checks for the gate of 80%', () => {
    const grade = (...results: boolean[]) => gradeStory(results, { thresholds: THRESHOLDS })
    expect(grade(true, true, true)).toEqual({ ratio: 1, passed: true })
    expect(grade(true, false, true).passed).toBe(false)
    expect(grade()).toEqual({ ratio: 0, passed: false })
  })
  it('gives a pass a shortest time below its natural one', () => {
    expect(minPassMs(60_000)).toBeGreaterThan(20_000)
    expect(minPassMs(60_000)).toBeLessThan(40_000)
    expect(minPassMs(-5)).toBe(0)
  })
})
