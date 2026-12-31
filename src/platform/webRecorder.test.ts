import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RecorderError, classifyMicrophoneError } from './errors'
import type { MonoPcm } from './pcm'
import { openPcmCapture } from './pcmCapture'
import { createWebRecorder } from './webRecorder'

vi.mock('./pcmCapture', () => ({ openPcmCapture: vi.fn() }))

const events: string[] = []
const track = { stop: () => events.push('track stopped') }
const getUserMedia = vi.fn()

function captureOf(finish: () => Promise<MonoPcm>) {
  vi.mocked(openPcmCapture).mockResolvedValue({ finish, close: () => events.push('engine closed') })
}
const codeOf = (promise: Promise<unknown>) =>
  promise.then(
    () => 'no error',
    (error: unknown) => (error instanceof RecorderError ? error.code : error),
  )

beforeEach(() => {
  events.length = 0
  getUserMedia.mockReset().mockResolvedValue({ getTracks: () => [track] })
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } })
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('classifies why a microphone did not open', () => {
  const codes = ['NotAllowedError', 'SecurityError', 'NotFoundError', 'NotReadableError', 'AbortError'].map(
    (name) => classifyMicrophoneError(new DOMException('', name)),
  )
  expect(codes).toEqual([
    'permission_denied',
    'permission_denied',
    'no_microphone',
    'microphone_failed',
    'microphone_failed',
  ])
  expect(classifyMicrophoneError('odd')).toBe('microphone_failed')
})

describe('createWebRecorder', () => {
  it('closes the microphone only after the last samples, and returns WAV', async () => {
    captureOf(async () => {
      await Promise.resolve()
      events.push('flushed')
      return { samples: new Float32Array(48_000).fill(0.1), sampleRate: 48_000 }
    })
    const recorder = createWebRecorder()
    await recorder.start()
    const { blob, durationMs, pcmSamples, sampleRate } = await recorder.stop()
    expect(events).toEqual(['flushed', 'engine closed', 'track stopped'])
    expect(blob.type).toBe('audio/wav')
    expect(new DataView(await blob.arrayBuffer()).getUint32(24, true)).toBe(48_000)
    expect(durationMs).toBe(1000)
    expect([pcmSamples.length, sampleRate]).toEqual([16_000, 16_000])
  })

  it('names the failure, logs it, and releases the microphone', async () => {
    const recorder = createWebRecorder()
    expect(await codeOf(recorder.stop())).toBe('not_recording')

    captureOf(async () => ({ samples: new Float32Array(0), sampleRate: 48_000 }))
    await recorder.start()
    expect(await codeOf(recorder.stop())).toBe('empty_recording')
    expect(events).toEqual(['engine closed', 'track stopped'])
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('empty_recording'))

    vi.mocked(openPcmCapture).mockRejectedValue(new RecorderError('no_audio_data'))
    expect(await codeOf(recorder.start())).toBe('no_audio_data')
    expect(events.at(-1)).toBe('track stopped')

    getUserMedia.mockRejectedValue(new DOMException('in use', 'NotReadableError'))
    expect(await codeOf(recorder.start())).toBe('microphone_failed')
    expect(console.warn).toHaveBeenLastCalledWith(expect.stringMatching(/NotReadableError: in use/))

    vi.stubGlobal('navigator', {})
    expect(await codeOf(recorder.start())).toBe('no_microphone')
  })

  it('drops a microphone that opens after the exercise was closed', async () => {
    const recorder = createWebRecorder()
    const starting = codeOf(recorder.start())
    await recorder.dispose()
    expect(await starting).toBe('cancelled')
    expect(events).toEqual(['track stopped'])
  })
})

describe('recognition next to the recording', () => {
  const recognizer = (isOnline: boolean) => ({
    isAvailable: () => isOnline,
    listen: vi.fn(() => ({ finish: () => Promise.resolve(['hola']), cancel: vi.fn() })),
  })
  const record = async (service: ReturnType<typeof recognizer>, recognizeLang?: string) => {
    captureOf(() => Promise.resolve({ samples: new Float32Array(4800).fill(0.1), sampleRate: 48_000 }))
    const recorder = createWebRecorder(service)
    await recorder.start({ recognizeLang })
    return (await recorder.stop()).transcripts
  }

  it('hears the same track, and only when it was asked for and can be reached', async () => {
    const online = recognizer(true)
    expect(await record(online, 'es-ES')).toEqual(['hola'])
    expect(online.listen).toHaveBeenCalledWith('es-ES', track)
    expect(await record(online)).toBeNull()
    const offline = recognizer(false)
    expect(await record(offline, 'es-ES')).toBeNull()
    expect(offline.listen).not.toHaveBeenCalled()
  })
})
