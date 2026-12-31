import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createWebSpeechToText } from './speechRecognition'

class FakeRecognition extends EventTarget {
  static last: FakeRecognition
  static failsWithTrack = false
  lang = ''
  started: unknown[] = []
  constructor() {
    super()
    FakeRecognition.last = this
  }
  start(...args: unknown[]) {
    if (FakeRecognition.failsWithTrack && args[0]) throw new TypeError('no track')
    this.started = args
  }
  stop = vi.fn(() => this.dispatchEvent(new Event('end')))
  abort = vi.fn(() => this.dispatchEvent(new Event('end')))
  hear(...parts: string[][]) {
    const results = parts.map((guesses) => guesses.map((transcript) => ({ transcript })))
    this.dispatchEvent(Object.assign(new Event('result'), { results }))
  }
}
const track = { kind: 'audio' } as MediaStreamTrack

beforeEach(() => {
  FakeRecognition.failsWithTrack = false
  vi.stubGlobal('webkitSpeechRecognition', FakeRecognition)
  vi.stubGlobal('navigator', { onLine: true })
  for (const kind of ['error', 'warn'] as const) vi.spyOn(console, kind)
})
afterEach(() => {
  expect(console.error).not.toHaveBeenCalled()
  expect(console.warn).not.toHaveBeenCalled()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

it('is there only online, and only where the browser has it', () => {
  const service = createWebSpeechToText()
  expect(service.isAvailable()).toBe(true)
  vi.stubGlobal('navigator', { onLine: false })
  expect(service.isAvailable()).toBe(false)
  vi.stubGlobal('navigator', { onLine: true })
  vi.stubGlobal('webkitSpeechRecognition', undefined)
  expect(service.isAvailable()).toBe(false)
})

it('listens to the recorded track and joins the parts of each guess', async () => {
  const listener = createWebSpeechToText().listen('es-ES', track)
  const fake = FakeRecognition.last
  expect([fake.lang, fake.started]).toEqual(['es-ES', [track]])
  fake.hear(['buenos', 'bueno'], ['días'])
  expect(await listener.finish()).toEqual(['buenos días', 'bueno días'])
})

it('falls back to its own microphone when it cannot take a track', () => {
  FakeRecognition.failsWithTrack = true
  createWebSpeechToText().listen('es-ES', track)
  expect(FakeRecognition.last.started).toEqual([])
})

it('tells "no words" from "did not work", and never throws or logs', async () => {
  const service = createWebSpeechToText()
  expect(await service.listen('es-ES').finish()).toEqual([])
  const failing = service.listen('es-ES')
  FakeRecognition.last.dispatchEvent(new Event('error'))
  expect(await failing.finish()).toBeNull()
  const cancelled = service.listen('es-ES')
  cancelled.cancel()
  expect(FakeRecognition.last.abort).toHaveBeenCalled()
  vi.stubGlobal('webkitSpeechRecognition', class {
    constructor() {
      throw new Error('blocked')
    }
  })
  expect(await service.listen('es-ES').finish()).toBeNull()
})

it('does not wait forever for a service that never ends', async () => {
  vi.useFakeTimers()
  const listener = createWebSpeechToText().listen('es-ES')
  FakeRecognition.last.stop.mockImplementation(() => true)
  FakeRecognition.last.hear(['hola'])
  const result = listener.finish()
  await vi.advanceTimersByTimeAsync(3000)
  expect(await result).toEqual(['hola'])
})
