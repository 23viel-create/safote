import { describe, expect, it } from 'vitest'
import { baseLetter, buildTiles, hiddenLetters } from './tileModel'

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
  })
})

describe('hiddenLetters', () => {
  it('finds the letters behind the blanks', () => {
    expect(hiddenLetters('l__k ___', 'look for').join('')).toBe('oofor')
  })

  it('keeps a mark together with its letter', () => {
    expect(hiddenLetters('ت_ل', 'تفّل')).toEqual(['فّ'])
    expect(baseLetter('فّ')).toBe('ف')
    expect(buildTiles('ت_ل', ['فّ'])[0]!.map(({ char }) => char)).toEqual(['ت', 'فّ', 'ل'])
  })
})
