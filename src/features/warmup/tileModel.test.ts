import { describe, expect, it } from 'vitest'
import { buildTiles, countSlots, fillSlots } from './tileModel'

describe('fillSlots', () => {
  it('fills blanks in order and leaves the rest open', () => {
    expect(fillSlots('l__v_', 'ea')).toBe('leav_')
    expect(fillSlots('l__k ___', 'ookor'.slice(0, 2) + 'for')).toBe('look for')
  })
})

describe('buildTiles', () => {
  it('separates words, and given letters from slots', () => {
    const [look, target] = buildTiles('l__k ___', '')
    expect(look!.map(({ isSlot }) => isSlot)).toEqual([false, true, true, false])
    expect(target).toHaveLength(3)
    expect(look!.map(({ char }) => char)).toEqual(['l', '', '', 'k'])
  })

  it('marks exactly one next slot, across words, until all are filled', () => {
    const nextAt = (typed: string) =>
      buildTiles('l__k ___', typed)
        .flat()
        .flatMap(({ isNext }, i) => (isNext ? i : []))
    expect(nextAt('')).toEqual([1])
    expect(nextAt('oo')).toEqual([4])
    expect(nextAt('oofor')).toEqual([])
    expect(countSlots('l__k ___')).toBe(5)
  })
})
