import { expect, it } from 'vitest'
import { type MissedItem, NO_RESULTS, withAnswer } from './SessionResults'

const word = (check: 'find_word' | 'meaning_choice'): MissedItem => ({ kind: 'story', passageId: 'a', check })

it('counts answers and keeps each item that went wrong once', () => {
  let results = withAnswer(NO_RESULTS, true, word('find_word'))
  results = withAnswer(results, false, word('meaning_choice'))
  results = withAnswer(results, false, word('meaning_choice'))
  // Without a name an item cannot be asked again, but it still counts.
  results = withAnswer(results, false)
  expect(results).toEqual({
    answered: 4,
    correct: 1,
    isVerified: false,
    missed: [word('meaning_choice')],
  })
  expect(NO_RESULTS.answered).toBe(0)
})
