import { describe, expect, it } from 'vitest'
import { getLanguagePack } from '../languages/allPacks'
import { buildPacerTimeline, chunkPhrases, findActivePhrase, pacerRate, scoreComprehension } from './reading'

const PHRASES = [
  { startMs: 100, endMs: 900 },
  { startMs: 1000, endMs: 1800 },
  { startMs: 2200, endMs: 3000 },
]

describe('findActivePhrase', () => {
  it.each([
    [0, -1], [100, 0], [950, 0], [1000, 1], [2100, 1], [2200, 2], [9999, 2],
  ])('at %dms returns %d', (time, index) => {
    expect(findActivePhrase(PHRASES, time)).toBe(index)
  })
})

describe('silent reading pacer', () => {
  const timeline = buildPacerTimeline(PHRASES)

  it('starts at zero and leaves no gaps', () => {
    expect(timeline).toEqual([
      { startMs: 0, durationMs: 900 },
      { startMs: 900, durationMs: 1200 },
      { startMs: 2100, durationMs: 800 },
    ])
  })

  it('runs at the rate that reaches the target speed', () => {
    // 6 words in 2.9 s is about 124 per minute.
    const natural = 6 / (2900 / 60_000)
    expect(pacerRate(timeline, 6, natural)).toBeCloseTo(1, 10)
    expect(pacerRate(timeline, 6, natural * 1.5)).toBeCloseTo(1.5, 10)
    expect(pacerRate([], 0, 170)).toBe(1)
  })
})

describe('scoreComprehension', () => {
  const pack = getLanguagePack('he-en')
  const question = (id: string, expectedConcepts: string[][]) => ({
    id, prompt: '', expectedConcepts, modelAnswer: '',
  })
  const questions = [
    question('q1', [['kitchen'], ['night', 'evening']]),
    question('q2', [['write'], ['child', 'kid'], ['pay attention']]),
  ]

  it('matches inflected keywords in any order', () => {
    const answers = ['At night, in the kitchen', 'She paid attention to her children and wrote']
    expect(scoreComprehension(questions, answers, pack)).toEqual({ ratio: 1, passed: true })
  })

  it('passes at exactly the 0.80 gate and fails below it', () => {
    expect(scoreComprehension(questions, ['kitchen night', 'kids writing'], pack)).toEqual({
      ratio: 0.8, passed: true,
    })
    expect(scoreComprehension(questions, ['kitchen night', 'kids'], pack).passed).toBe(false)
  })

  it('does not credit an answer given to another question', () => {
    expect(scoreComprehension(questions, ['write kids', 'kitchen night'], pack).ratio).toBe(0)
  })

  it('never passes blank answers or an empty question list', () => {
    expect(scoreComprehension(questions, [], pack).passed).toBe(false)
    expect(scoreComprehension([], [], pack).passed).toBe(false)
  })
})

describe('chunkPhrases', () => {
  it('keeps to punctuation and avoids single leftover words', () => {
    expect(chunkPhrases('One two three four five six. "Yes," she said.\n\nThe end')).toEqual([
      'One two three', 'four five six.', '"Yes,"', 'she said.', 'The end',
    ])
    expect(chunkPhrases('  ')).toEqual([])
  })
})
