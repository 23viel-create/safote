import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AIServiceError } from './errors'
import {
  classifyHttpFailure,
  classifyRequestError,
  cleanKey,
  createGeminiService,
  parseCorrections,
  parsePassage,
} from './geminiAi'

const item = (said: string) => ({ said, better: 'depend on', explanationL1: 'הסבר' })
const reply = (body: unknown) => ({
  steps: [
    { type: 'thought', content: [{ type: 'text', text: 'ignored' }] },
    { type: 'model_output', content: [{ type: 'text', text: JSON.stringify(body) }] },
  ],
})

describe('parseCorrections', () => {
  it('never returns more than two corrections', () => {
    const corrections = [item('a'), item('b'), item('c')]
    expect(parseCorrections(reply({ corrections }))).toEqual(corrections.slice(0, 2))
  })

  it('drops incomplete items and accepts an empty list', () => {
    const corrections = [{ said: 'a' }, { ...item('b'), better: ' ' }, item('c')]
    expect(parseCorrections(reply({ corrections }))).toEqual([item('c')])
    expect(parseCorrections(reply({ corrections: [] }))).toEqual([])
  })

  it('throws on anything else, so that callers fall back to offline cues', () => {
    for (const response of [null, {}, { steps: [] }, reply({}), reply('text')]) {
      expect(() => parseCorrections(response)).toThrow()
    }
  })
})

it('parsePassage returns the text and throws on anything else', () => {
  expect(parsePassage(reply({ text: 'A story.' }))).toBe('A story.')
  for (const response of [null, {}, reply({}), reply({ text: 3 })]) {
    expect(() => parsePassage(response)).toThrow()
  }
})

describe('classifyHttpFailure', () => {
  const gateway = (code: number, status: string, message = '', reason?: string) => ({
    error: { code, status, message, details: reason ? [{ reason }] : [] },
  })
  const service = (code: string) => ({ error: { code, message: '' } })

  it.each([
    // The exact answer of the live server to a wrong key.
    [400, gateway(400, 'INVALID_ARGUMENT', 'API key not valid.', 'API_KEY_INVALID'), 'invalid_key'],
    [401, service('authentication'), 'invalid_key'],
    [400, gateway(400, 'FAILED_PRECONDITION', 'User location is not supported for the API use.'), 'region'],
    [400, service('failed_precondition'), 'blocked'],
    [403, gateway(403, 'PERMISSION_DENIED', 'Your API key was reported as leaked.'), 'blocked'],
    [402, service('payment_required'), 'quota'],
    [429, service('quota_exceeded'), 'quota'],
    [404, service('model_not_found'), 'model_unavailable'],
    [504, service('deadline_exceeded'), 'timeout'],
    [503, service('service_unavailable'), 'overloaded'],
    [400, service('invalid_request'), 'bad_request'],
    [500, null, 'overloaded'],
    [418, 'text', 'bad_request'],
  ])('reads HTTP %i', (status, body, reason) => {
    expect(classifyHttpFailure(status, body).reason).toBe(reason)
  })

  it('carries a short code for Advanced Mode', () => {
    expect(classifyHttpFailure(429, service('quota_exceeded')).code).toBe('quota (HTTP 429, quota_exceeded)')
    expect(classifyHttpFailure(500, null).code).toBe('overloaded (HTTP 500)')
  })
})

it('classifyRequestError tells a slow answer from a missing connection', () => {
  expect(classifyRequestError(new DOMException('', 'TimeoutError')).reason).toBe('timeout')
  expect(classifyRequestError(new TypeError('Failed to fetch')).reason).toBe('network')
  expect(classifyRequestError(new SyntaxError('x')).reason).toBe('bad_response')
})

it('cleanKey removes invisible marks and spaces that come along when copying', () => {
  expect(cleanKey('\u200f AQ.ab-C_1\u202c\n')).toBe('AQ.ab-C_1')
})

describe('createGeminiService', () => {
  const fetchMock = vi.fn()
  const failureOf = (promise: Promise<unknown>) => promise.then(() => null, (error: unknown) => error)
  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })
  const context = { l1Code: 'he', l2Code: 'en', topic: 'x', focusTraps: [] }
  const recording = { pcmSamples: new Float32Array(160).fill(0.1), sampleRate: 16_000 }

  it('sends WAV, asks not to be stored, and sends only headers a browser may send', async () => {
    fetchMock.mockResolvedValue(Response.json(reply({ corrections: [item('a')] })))
    expect(await createGeminiService('\u200fkey').getMini432Feedback(recording, context)).toHaveLength(1)
    const { headers, body } = fetchMock.mock.calls[0]![1]
    // The server refuses the preflight of a request with any other header.
    expect(headers).toEqual({ 'Content-Type': 'application/json', 'x-goog-api-key': 'key' })
    const { store, input } = JSON.parse(body)
    expect(store).toBe(false)
    expect(input[1]).toMatchObject({ type: 'audio', mime_type: 'audio/wav' })
    expect(atob(input[1].data).slice(0, 4)).toBe('RIFF')
  })

  it('checks a key with one small request', async () => {
    fetchMock.mockResolvedValue(Response.json({ steps: [] }))
    await expect(createGeminiService('key').checkConnection()).resolves.toBeUndefined()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0]![1].body.length).toBeLessThan(300)
  })

  it('rejects with a reason and logs it without the key', async () => {
    const service = createGeminiService('secret-key')
    fetchMock.mockResolvedValue(Response.json({ error: { code: 'quota_exceeded' } }, { status: 429 }))
    const failure = await failureOf(service.getMini432Feedback(recording, context))
    expect(failure).toBeInstanceOf(AIServiceError)
    expect(failure).toMatchObject({ reason: 'quota' })
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    expect(await failureOf(service.checkConnection())).toMatchObject({ reason: 'network' })
    fetchMock.mockResolvedValue(new Response('<html>'))
    expect(await failureOf(service.checkConnection())).toMatchObject({ reason: 'bad_response' })
    const logged = vi.mocked(console.warn).mock.calls.flat().join()
    expect(logged).toContain('quota (HTTP 429, quota_exceeded)')
    expect(logged).not.toContain('secret-key')
  })
})
