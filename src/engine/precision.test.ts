import { describe, expect, it } from 'vitest'
import { type PrecisionCheck, drawPrecisionChecks, mixOptions } from './precision'

const check = (id: string, kind: PrecisionCheck['kind']): PrecisionCheck => ({
  id, kind, promptL1: id, options: ['right', 'wrong', 'worse'], answer: 0,
})
const pool = [check('a', 'vocabulary'), check('b', 'vocabulary'), check('c', 'norm'), check('d', 'myth')]

describe('precision checks', () => {
  it('keeps the right answer right wherever it lands', () => {
    for (const roll of [0, 0.3, 0.6, 0.99]) {
      const mixed = mixOptions(pool[0]!, () => roll)
      expect(mixed.options[mixed.answer]).toBe('right')
      expect([...mixed.options].sort()).toEqual(['right', 'worse', 'wrong'])
    }
  })

  it('draws so many of each kind, none twice, and never more than there are', () => {
    const drawn = drawPrecisionChecks(pool, { vocabulary: 1, norm: 5, spelling: 2 }, () => 0.5)
    expect(drawn.map(({ kind }) => kind)).toEqual(['vocabulary', 'norm'])
    expect(drawPrecisionChecks(pool, { vocabulary: 9 }, Math.random).map(({ id }) => id).sort()).toEqual(['a', 'b'])
  })
})
