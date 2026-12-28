import { describe, expect, it } from 'vitest'
import { getLanguagePack } from '../languages'
import { buildPacerTimeline, findActivePhrase, scoreComprehension } from './reading'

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

describe('buildPacerTimeline', () => {
  it('starts at zero, leaves no gaps and scales by speed', () => {
    expect(buildPacerTimeline(PHRASES, 2)).toEqual([
      { startMs: 0, durationMs: 450 },
      { startMs: 450, durationMs: 600 },
      { startMs: 1050, durationMs: 400 },
    ])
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
