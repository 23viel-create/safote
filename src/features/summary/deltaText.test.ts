import { expect, it } from 'vitest'
import type { ProgressDelta } from '../../engine/progressDelta'
import { packLabels } from '../../components/packLabels'
import { deltaText, gainsText } from './deltaText'

const bar = { fromRatio01: 0, toRatio01: 1 }
const track = (from: number, to: number): ProgressDelta => ({
  ...bar,
  kind: 'track',
  trackId: 'reading',
  from,
  to,
  isBanked: false,
})

it('shows both levels and their difference', () => {
  expect(deltaText(track(12, 13.5))).toEqual({ before: '12.0', after: '13.5', gain: '+1.5' })
  expect(deltaText({ ...bar, kind: 'new_stage', from: 3, to: 4 })).toEqual({
    before: 'שלב 3',
    after: 'שלב 4',
    gain: '+1',
  })
  expect(deltaText({ ...bar, kind: 'automated_words', from: 7, to: 9, goal: 40 })).toEqual({
    before: '7',
    after: '9',
    gain: '+2',
  })
})

it('takes only as many decimals as the change needs, and never promises more than there is', () => {
  expect(deltaText(track(2.01, 2.04))).toEqual({ before: '2.01', after: '2.04', gain: '+0.03' })
  // Rounded down: 2.99 is not yet 3.
  expect(deltaText(track(2.85, 2.99))).toEqual({ before: '2.8', after: '2.9', gain: '+0.1' })
  expect(deltaText(track(2.001, 2.002))).toBeNull()
  const way = (from: number, to: number) => deltaText({ ...bar, kind: 'stage_progress', nextStage: 4, from, to })
  expect(way(0.41, 0.46)).toEqual({ before: '41%', after: '46%', gain: '+5%' })
  expect(way(0.412, 0.416)).toEqual({ before: '41.2%', after: '41.6%', gain: '+0.4%' })
})

it('tells what was practiced, and nothing when nothing was', () => {
  expect(gainsText({ strengthened: [], introduced: [], practicedPatternIds: [] }, packLabels({}))).toEqual([])
  expect(gainsText({ strengthened: ['a'], introduced: ['b', 'c'], practicedPatternIds: ['d'] }, packLabels({}))).toEqual([
    'מילה אחת התחזקה',
    '2 מילים חדשות',
    'תבנית משפט אחת',
  ])
})
