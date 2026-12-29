import { describe, expect, it } from 'vitest'
import { computeSpeechFluency } from './metrics'
import {
  analyzeSpeech, findSpeechOnsetMs,
  detectedSpeechSec,
  estimateFluency,
  joinAnalyses,
  segmentSpeech,
  withFluency,
} from './vad'

const RATE = 16_000

/** Deterministic noise in −1..1. */
function noise() {
  let state = 1
  return () => ((state = (state * 16807) % 2147483647) / 2147483647) * 2 - 1
}

/** One spoken "syllable": a 150 Hz tone whose loudness rises and falls over 200 ms. */
const SYLLABLE_SEC = 0.2
const syllables = (count: number, level = 0.3) =>
  Array.from({ length: count * SYLLABLE_SEC * RATE }, (_, i) => {
    const t = i / RATE
    const envelope = 0.25 + 0.75 * Math.sin((Math.PI * t) / SYLLABLE_SEC) ** 2
    return level * envelope * Math.sin(2 * Math.PI * 150 * t)
  })
const silence = (seconds: number) => new Array<number>(Math.round(seconds * RATE)).fill(0)

const withNoise = (samples: number[], level: number) => {
  const next = noise()
  return samples.map((sample) => sample + level * next())
}

const analyze = (...parts: number[][]) => analyzeSpeech(parts.flat(), RATE)!

describe('silence handling', () => {
  it('trims leading and trailing silence', () => {
    const result = analyze(silence(1), syllables(5), silence(2))
    expect(result.speakingDurationSec).toBeCloseTo(1, 1)
    expect(result.midClausePausesSec).toEqual([])
    expect(result.boundaryPausesSec).toEqual([])
  })

  it('finds no speech in silence, faint noise or an empty recording', () => {
    expect(analyzeSpeech([], RATE)).toBeNull()
    expect(analyzeSpeech(silence(3), RATE)).toBeNull()
    expect(analyzeSpeech(withNoise(silence(3), 0.002), RATE)).toBeNull()
  })

  it('ignores a click in an otherwise silent part', () => {
    const click = new Array<number>(RATE * 0.02).fill(0.5)
    const result = analyze(silence(1), click, silence(1), syllables(5))
    expect(result.speakingDurationSec).toBeCloseTo(1, 1)
  })
})

describe('pause classification', () => {
  it('separates mid-clause pauses from boundary pauses', () => {
    const result = analyze(
      syllables(4), silence(0.5), syllables(4), silence(2), syllables(4), silence(1), syllables(4),
    )
    expect(result.midClausePausesSec).toHaveLength(2)
    expect(result.midClausePausesSec[0]).toBeCloseTo(0.5, 1)
    expect(result.midClausePausesSec[1]).toBeCloseTo(1, 1)
    expect(result.boundaryPausesSec).toHaveLength(1)
    expect(result.boundaryPausesSec[0]).toBeCloseTo(2, 1)
  })

  it.each([
    [0.15, 0, 0],
    [0.24, 0, 0],
    [0.27, 1, 0],
    [1.17, 1, 0],
    [1.23, 0, 1],
  ])('a gap of %ds gives %d mid-clause and %d boundary pauses', (gap, mid, boundary) => {
    const result = analyze(syllables(4), silence(gap), syllables(4))
    expect(result.midClausePausesSec).toHaveLength(mid)
    expect(result.boundaryPausesSec).toHaveLength(boundary)
  })
})

describe('syllable estimation', () => {
  it.each([1, 3, 10])('counts %d syllables', (count) => {
    expect(analyze(silence(0.3), syllables(count), silence(0.3)).syllableCount).toBe(count)
  })

  it('does not count ripples closer than 110 ms', () => {
    // 25 Hz flutter puts loudness peaks 40 ms apart.
    const flutter = syllables(5).map((s, i) => s * (0.7 + 0.3 * Math.sin((2 * Math.PI * 25 * i) / RATE)))
    expect(analyze(flutter).syllableCount).toBeLessThanOrEqual(6)
  })
})

describe('adaptation', () => {
  const speech = [silence(0.5), syllables(6), silence(0.6), syllables(6), silence(0.5)].flat()

  it.each([
    ['a quiet speaker', speech.map((s) => s * 0.1)],
    ['background noise', withNoise(speech, 0.02)],
  ])('gives the same result with %s', (_, samples) => {
    const result = analyzeSpeech(samples, RATE)!
    expect(result.syllableCount).toBe(12)
    expect(result.midClausePausesSec).toHaveLength(1)
  })

  it('works at other sample rates', () => {
    const everyOther = speech.filter((_, i) => i % 2 === 0)
    expect(analyzeSpeech(everyOther, RATE / 2)).toMatchObject({ syllableCount: 12 })
  })
})

describe('estimateFluency', () => {
  it('feeds only mid-clause pauses into the pause rate, while every pause ends a run', () => {
    const samples = [
      silence(1), syllables(6), silence(0.5), syllables(6), silence(2), syllables(6),
    ].flat()
    const result = estimateFluency(samples, RATE)!
    expect(result).toMatchObject(
      computeSpeechFluency(18, result.speakingDurationSec, result.midClausePausesSec, 0.25, 1),
    )
    expect(result.meanLengthOfRun).toBe(6)
    expect(result.midClausePausesPerMin).toBeCloseTo(60 / result.speakingDurationSec, 10)
  })

  it('returns null without speech', () => {
    expect(estimateFluency(silence(1), RATE)).toBeNull()
  })
})

describe('two recordings as one turn', () => {
  it('counts speech without pauses, and the gap only as the end of a run', () => {
    const first = analyze(syllables(6), silence(0.5), syllables(6))
    const second = analyze(syllables(6), silence(2), syllables(6))
    expect(detectedSpeechSec(first)).toBeCloseTo(2.4, 1)
    const joined = joinAnalyses(first, second)
    expect(detectedSpeechSec(joined)).toBeCloseTo(4.8, 1)
    expect(withFluency(joined)).toMatchObject({ syllableCount: 24, meanLengthOfRun: 6 })
  })
})

describe('segmentSpeech', () => {
  const samples = [
    silence(1), syllables(4), silence(0.5), syllables(4), silence(0.1), syllables(4), silence(2),
    syllables(4),
  ].flat()

  it('lists speech and pauses in order, starting at the first sound', () => {
    const segments = segmentSpeech(samples, RATE)
    expect(segments.map(({ kind }) => kind)).toEqual([
      'speech', 'hesitation', 'speech', 'boundary', 'speech',
    ])
    expect(segments[0]!.startSec).toBe(0)
    segments.slice(1).forEach((segment, i) => expect(segment.startSec).toBe(segments[i]!.endSec))
  })

  it('agrees with the analysis it illustrates', () => {
    const segments = segmentSpeech(samples, RATE)
    const { speakingDurationSec, midClausePausesSec, boundaryPausesSec } = analyzeSpeech(samples, RATE)!
    expect(segments.at(-1)!.endSec).toBeCloseTo(speakingDurationSec, 5)
    const count = (kind: string) => segments.filter((segment) => segment.kind === kind).length
    expect(count('hesitation')).toBe(midClausePausesSec.length)
    expect(count('boundary')).toBe(boundaryPausesSec.length)
  })

  it('is empty without speech', () => {
    expect(segmentSpeech(silence(2), RATE)).toEqual([])
  })
})

describe('findSpeechOnsetMs', () => {
  const onset = (fromMs: number, ...parts: number[][]) =>
    findSpeechOnsetMs(parts.flat(), RATE, fromMs)

  it('measures from the end of the call to the first sound', () => {
    expect(onset(1000, silence(1.6), syllables(5), silence(0.5))! / 1000).toBeCloseTo(0.6, 1)
  })

  it('does not take the call for the reply', () => {
    // The call is heard through the speaker, louder than the learner.
    const call = syllables(5, 0.9)
    expect(onset(1000, call, silence(0.7), syllables(5), silence(0.5))! / 1000).toBeCloseTo(0.7, 1)
    expect(onset(1000, call, silence(2))).toBeNull()
  })

  it('counts a reply that begins before the call has ended as immediate', () => {
    expect(onset(1000, silence(0.8), syllables(10), silence(0.5))).toBe(0)
  })

  it('finds nothing in silence', () => {
    expect(onset(500, silence(3))).toBeNull()
  })
})
