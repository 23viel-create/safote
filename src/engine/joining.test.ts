import { expect, it } from 'vitest'
import { BLANK, joinParts } from './joining'

const J = '\u200d'
const arabic = { nonJoiningLetters: 'اد' }

it('keeps the shapes that letters have in the whole word', () => {
  expect(joinParts(['ك', 'تب'], arabic)).toEqual([`ك${J}`, `${J}تب`])
  expect(joinParts(['كّ', 'ب'], arabic)).toEqual([`كّ${J}`, `${J}ب`])
})

it('does not join after a letter that stands apart, or across a space', () => {
  expect(joinParts(['ا', 'ب'], arabic)).toEqual(['ا', 'ب'])
  expect(joinParts(['ب', ' ', 'ب'], arabic)).toEqual(['ب', ' ', 'ب'])
})

it('shapes the neighbours of a blank as if a letter stood there', () => {
  expect(joinParts(['ب', BLANK, 'ت'], arabic)).toEqual([`ب${J}`, `${J}${BLANK}${J}`, `${J}ت`])
})

it('changes nothing in a script whose letters stand apart', () => {
  expect(joinParts(['c', 'at'], {})).toEqual(['c', 'at'])
})
