import { expect, it } from 'vitest'
import type { DailySessionLog } from '../../engine/types'
import { getSeedPack } from '../../languages'
import { orderPassages, passageBlock } from './pickNextPassage'

const [a, b, c] = getSeedPack('he-en').passages as [
  ReturnType<typeof getSeedPack>['passages'][number],
  ReturnType<typeof getSeedPack>['passages'][number],
  ReturnType<typeof getSeedPack>['passages'][number],
]
const read = (id: string): DailySessionLog => ({
  id, pairId: 'he-en', dateIso: '', mode: 'full', completedBlocks: [passageBlock(id)], durationSec: 0,
})

it('offers the least-read passages first', () => {
  const ordered = orderPassages([a, b, c], [read(a.id), read(a.id), read(b.id)], 0.98)
  expect(ordered).toEqual([c, b, a])
})

it('never offers a passage below the coverage threshold', () => {
  expect(orderPassages([{ ...a, verifiedCoverage: 0.97 }, b], [], 0.98)).toEqual([b])
})
