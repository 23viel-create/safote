import { expect, it } from 'vitest'
import { COMMIT_PX, swipeSide } from './swipe'

it('commits to a side once the drag is long enough', () => {
  expect(swipeSide(COMMIT_PX - 1, 0, 1000)).toBeNull()
  expect(swipeSide(COMMIT_PX, 0, 1000)).toBe(1)
  expect(swipeSide(-COMMIT_PX, 0, 1000)).toBe(-1)
})

it('commits earlier on a flick, but not on a twitch', () => {
  expect(swipeSide(30, 0, 40)).toBe(1)
  expect(swipeSide(10, 0, 2)).toBeNull()
})

it('ignores vertical and diagonal movement', () => {
  expect(swipeSide(60, 60, 100)).toBeNull()
  expect(swipeSide(0, 200, 100)).toBeNull()
})
