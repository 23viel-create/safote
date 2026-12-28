import { expect, it } from 'vitest'
import { type HvptAccuracy, recordHvptAnswer } from './hvpt'

it('counts attempts and correct answers per contrast', () => {
  let accuracy: HvptAccuracy = {}
  accuracy = recordHvptAnswer(accuracy, 'live-leave', true)
  accuracy = recordHvptAnswer(accuracy, 'live-leave', false)
  accuracy = recordHvptAnswer(accuracy, 'bad-bed', true)
  expect(accuracy).toEqual({
    'live-leave': { attempts: 2, correct: 1 },
    'bad-bed': { attempts: 1, correct: 1 },
  })
})
