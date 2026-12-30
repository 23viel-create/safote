import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createWebFeedback } from './feedback'

const started = vi.fn()

beforeEach(() => {
  started.mockClear()
  const param = { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }
  const node = { connect: (next: unknown) => next, start: started, stop: vi.fn() }
  vi.stubGlobal(
    'AudioContext',
    class {
      currentTime = 0
      state = 'running'
      createOscillator = () => ({ ...node, frequency: param })
      createGain = () => ({ ...node, gain: param })
    },
  )
})
afterEach(() => vi.unstubAllGlobals())

it('plays nothing while muted or while the microphone is in use', () => {
  const feedback = createWebFeedback()
  feedback.setSoundEnabled(false)
  feedback.tap()
  feedback.success()
  feedback.setSoundEnabled(true)
  feedback.setPaused(true)
  feedback.miss()
  feedback.celebrate()
  expect(started).not.toHaveBeenCalled()
  feedback.setPaused(false)
  feedback.miss()
  expect(started).toHaveBeenCalled()
})

it('still vibrates when only the sound is off, and tolerates a browser with neither', () => {
  const vibrate = vi.fn()
  vi.stubGlobal('navigator', { vibrate })
  const feedback = createWebFeedback()
  feedback.setSoundEnabled(false)
  feedback.tap()
  expect(vibrate).toHaveBeenCalledWith(10)
  vi.stubGlobal('navigator', undefined)
  vi.stubGlobal('AudioContext', undefined)
  feedback.setSoundEnabled(true)
  expect(() => feedback.tap()).not.toThrow()
})
