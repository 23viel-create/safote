import { describe, expect, it } from 'vitest'
import { encodeWav, meterLevel } from './pcm'

it('encodes 16-bit mono WAV and clips out-of-range samples', () => {
  const bytes = encodeWav({ samples: new Float32Array([0, 1, -2]), sampleRate: 16000 })
  const view = new DataView(bytes.buffer)
  expect(new TextDecoder().decode(bytes.slice(0, 4))).toBe('RIFF')
  expect(view.getUint32(4, true)).toBe(bytes.length - 8)
  expect(view.getUint32(24, true)).toBe(16000)
  expect(view.getUint32(40, true)).toBe(6)
  expect([44, 46, 48].map((offset) => view.getInt16(offset, true))).toEqual([0, 32767, -32767])
})

describe('meterLevel', () => {
  it('rises with loudness and stays within 0..1', () => {
    const levels = [0, 0.001, 0.01, 0.1, 1].map((value) => meterLevel(new Float32Array(64).fill(value)))
    expect(levels[0]).toBe(0)
    expect(levels[1]).toBe(0)
    expect(levels[2]).toBeGreaterThan(0)
    expect(levels[3]).toBeGreaterThan(levels[2]!)
    expect(levels[4]).toBe(1)
  })

  it('treats an empty block as silence', () => {
    expect(meterLevel([])).toBe(0)
  })
})
