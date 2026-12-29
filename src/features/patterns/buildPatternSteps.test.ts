import { expect, it } from 'vitest'
import { createPatternProgress } from '../../engine/patterns'
import { getSeedPack } from '../../languages/allPacks'
import { BRIDGE_LOAD, FULL_LOAD, SHORT_LOAD, buildPatternSteps } from './buildPatternSteps'

const { patterns: items } = getSeedPack('he-en')
const progress = items.map(({ id }) => createPatternProgress(id, 'he-en'))
const planned = (index: number, needsIntro: boolean) => ({
  patternId: items[index]!.id,
  needsIntro,
  reasonL1: 'reason',
})

it('introduces a new pattern before any drill of it', () => {
  const steps = buildPatternSteps([planned(0, false), planned(1, true)], items, progress, FULL_LOAD)
  expect(steps.map(({ kind }) => kind)).toEqual([
    ...Array(5).fill('chunk_slot'),
    ...Array(2).fill('elicited_imitation'),
    'intro',
    ...Array(5).fill('chunk_slot'),
    ...Array(2).fill('elicited_imitation'),
  ])
  expect(steps.every(({ reasonL1 }) => reasonL1 === 'reason')).toBe(true)
})

it('continues where the last session stopped', () => {
  const practiced = progress.map((p) => ({ ...p, fsrs: { ...p.fsrs, reps: 4 } }))
  const steps = buildPatternSteps([planned(0, false)], items, practiced, BRIDGE_LOAD)
  expect(steps.map(({ itemIndex }) => itemIndex)).toEqual([4, 0, 1, 2, 1])
})

it('keeps a short session to the slots', () => {
  const steps = buildPatternSteps([planned(0, true)], items, progress, SHORT_LOAD)
  expect(steps).toHaveLength(5)
  expect(steps.some(({ kind }) => kind === 'elicited_imitation')).toBe(false)
})

it('introduces exchanges together, and then takes them in turn', () => {
  const { patterns } = getSeedPack('he-ar')
  const exchanges = patterns.filter(({ exchange }) => exchange).slice(0, 2)
  const sentence = patterns.find(({ exchange }) => !exchange)!
  const steps = buildPatternSteps(
    [sentence, ...exchanges].map(({ id }) => ({ patternId: id, needsIntro: true, reasonL1: 'r' })),
    patterns,
    patterns.map(({ id }) => createPatternProgress(id, 'he-ar')),
    SHORT_LOAD,
  )
  const [a, b] = exchanges.map(({ id }) => id)
  expect(steps.slice(0, 7).map(({ kind, patternId }) => [kind, patternId])).toEqual([
    ['intro', a],
    ['intro', b],
    ['call_and_response', a],
    ['call_and_response', b],
    ['call_and_response', a],
    ['call_and_response', b],
    ['intro', sentence.id],
  ])
})
