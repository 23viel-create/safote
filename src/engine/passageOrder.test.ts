import { expect, it } from 'vitest'
import { openPassages, orderPassages, passageBlock } from './passageOrder'
import { makePassage, makeSession } from './testFixtures'

const [a, b, c] = [makePassage('a'), makePassage('b'), makePassage('c')]
const read = (id: string) => makeSession(0, { completedBlocks: [passageBlock(id)] })

it('offers the least-read passages first', () => {
  const ordered = orderPassages([a, b, c], [read('a'), read('a'), read('b')], 0.98)
  expect(ordered).toEqual([c, b, a])
})

it('never offers a passage below the coverage threshold', () => {
  expect(orderPassages([makePassage('a', 0.97), b], [], 0.98)).toEqual([b])
})

it('opens dialogues first, and lets texts take their place in reading', () => {
  const talk = { ...makePassage('talk'), kind: 'dialogue' as const }
  const later = { ...makePassage('later'), fromStage: 5 }
  const ids = (stage: number, use: 'reading' | 'speaking') =>
    openPassages([talk, later], stage, use).map(({ id }) => id)
  expect(ids(1, 'reading')).toEqual(['talk'])
  expect(ids(5, 'reading')).toEqual(['later'])
  expect(ids(5, 'speaking')).toEqual(['talk', 'later'])
})
