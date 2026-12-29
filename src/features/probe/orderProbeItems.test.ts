import { expect, it } from 'vitest'
import { getSeedPack } from '../../languages/allPacks'
import { RUN_LENGTH, orderProbeItems } from './orderProbeItems'

it('uses every item once, in runs that rotate through the contrasts', () => {
  const { semanticProbeItems: items } = getSeedPack('he-en')
  const ordered = orderProbeItems(items)
  expect(new Set(ordered).size).toBe(items.length)
  const runs = Array.from({ length: items.length / RUN_LENGTH }, (_, i) =>
    ordered.slice(i * RUN_LENGTH, (i + 1) * RUN_LENGTH).map((item) => item.contrastId),
  )
  expect(runs.every((run) => new Set(run).size === 1)).toBe(true)
  const order = runs.map((run) => run[0])
  expect(order.slice(0, 3)).toEqual(order.slice(3))
  expect(new Set(order).size).toBe(3)
})
