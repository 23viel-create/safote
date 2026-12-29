import { describe, expect, it } from 'vitest'
import { analyzeSpeech } from '../engine/vad'
import { ANALYSIS_RATE, encodeWav, joinBlocks, meterLevel, resample } from './pcm'

const tone = (hz: number, sampleRate: number, seconds: number, gain = 0.5) =>
  Float32Array.from({ length: Math.round(sampleRate * seconds) }, (_, i) =>
    gain * Math.sin((2 * Math.PI * hz * i) / sampleRate),
  )
const rms = (samples: Float32Array) =>
  Math.sqrt(samples.reduce((sum, sample) => sum + sample ** 2, 0) / samples.length)

describe('encodeWav', () => {
  it.each([16_000, 44_100, 48_000])('writes a valid 16-bit mono header at %i Hz', (sampleRate) => {
    const samples = tone(440, sampleRate, 0.5)
    const bytes = encodeWav({ samples, sampleRate })
    const view = new DataView(bytes.buffer)
    const ascii = (from: number, to: number) => new TextDecoder().decode(bytes.slice(from, to))
    expect(ascii(0, 4)).toBe('RIFF')
    expect(ascii(8, 16)).toBe('WAVEfmt ')
    expect(ascii(36, 40)).toBe('data')
    expect(view.getUint32(4, true)).toBe(bytes.length - 8)
    expect(view.getUint16(20, true)).toBe(1)
    expect(view.getUint16(22, true)).toBe(1)
    expect(view.getUint32(24, true)).toBe(sampleRate)
    expect(view.getUint32(28, true)).toBe(sampleRate * 2)
    expect(view.getUint16(34, true)).toBe(16)
    expect(view.getUint32(40, true)).toBe(samples.length * 2)
    expect(bytes.length).toBe(44 + samples.length * 2)
    expect(bytes.slice(44).some((byte) => byte !== 0)).toBe(true)
  })

  it('clips out-of-range samples', () => {
    const view = new DataView(encodeWav({ samples: new Float32Array([0, 1, -2]), sampleRate: 16000 }).buffer)
    expect([44, 46, 48].map((offset) => view.getInt16(offset, true))).toEqual([0, 32767, -32767])
  })
})

it('joinBlocks keeps the order and accepts nothing', () => {
  expect([...joinBlocks([new Float32Array([1, 2]), new Float32Array([3])])]).toEqual([1, 2, 3])
  expect(joinBlocks([])).toHaveLength(0)
})

describe('resample', () => {
  it.each([44_100, 48_000, 22_050])('keeps length and loudness of speech sounds from %i Hz', (rate) => {
    const { samples, sampleRate } = resample({ samples: tone(1000, rate, 1), sampleRate: rate }, ANALYSIS_RATE)
    expect(sampleRate).toBe(16_000)
    expect(samples).toHaveLength(16_000)
    expect(rms(samples)).toBeCloseTo(0.5 / Math.SQRT2, 2)
    const expected = tone(1000, 16_000, 1)
    expect(Math.max(...samples.slice(100, -100).map((s, i) => Math.abs(s - expected[i + 100]!)))).toBeLessThan(0.02)
  })

  it('removes sounds above the new range instead of folding them back', () => {
    const { samples } = resample({ samples: tone(12_000, 48_000, 1), sampleRate: 48_000 }, ANALYSIS_RATE)
    expect(rms(samples.slice(100, -100))).toBeLessThan(0.005)
  })

  it('leaves a headset at or below the target rate alone', () => {
    for (const sampleRate of [8_000, 16_000]) {
      const pcm = { samples: tone(300, sampleRate, 0.1), sampleRate }
      expect(resample(pcm, ANALYSIS_RATE)).toBe(pcm)
    }
  })

  it('gives the same speech measurements whatever the device records at', () => {
    const speech = (rate: number) =>
      joinBlocks([0.3, 0, 0.3].map((gain, i) => tone(200, rate, [1, 0.6, 1][i]!, gain)))
    for (const rate of [16_000, 44_100, 48_000]) {
      const pcm = resample({ samples: speech(rate), sampleRate: rate }, ANALYSIS_RATE)
      const { midClausePausesSec, speakingDurationSec } = analyzeSpeech(pcm.samples, pcm.sampleRate)!
      expect(midClausePausesSec).toHaveLength(1)
      expect(midClausePausesSec[0]).toBeCloseTo(0.6, 1)
      expect(speakingDurationSec).toBeCloseTo(2.6, 1)
    }
  })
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
