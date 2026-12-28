import { expect, it } from 'vitest'
import { makeUnit } from './testFixtures'
import { selectTrapReminders } from './traps'

const pack = { spokenTrapTags: ['preposition', 'calque'] }
const unit = (id: string, transferTrapTag: string, stage: 'declarative' | 'automated' = 'declarative') =>
  makeUnit({ id, transferTrapTag, stage })
const ids = (...args: Parameters<typeof selectTrapReminders>) =>
  selectTrapReminders(...args).map(({ id }) => id)

it('prefers one reminder per trap type and skips traps that only affect spelling', () => {
  const units = [
    unit('quiet', 'vowel_choice'), unit('listen-to', 'preposition'),
    unit('look-for', 'preposition'), unit('make-a-decision', 'calque'),
  ]
  expect(ids(units, pack)).toEqual(['listen-to', 'make-a-decision'])
  expect(ids(units.slice(0, 3), pack)).toEqual(['listen-to', 'look-for'])
  expect(ids(units.slice(0, 1), pack)).toEqual([])
})

it('prefers units that are not automatic yet', () => {
  expect(ids([unit('a', 'calque', 'automated'), unit('b', 'calque')], pack, 1)).toEqual(['b'])
})
