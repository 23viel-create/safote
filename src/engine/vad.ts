import { computeSpeechFluency } from './metrics'

/**
 * Local speech analysis from raw samples. Every result is an acoustic estimate: it knows
 * loudness and timing, not words, grammar or pronunciation.
 */
export interface SpeechAnalysis {
  /** From the first to the last speech sound, pauses included. */
  speakingDurationSec: number
  /** Hesitations inside an utterance: longer than 0.25 s, up to 1.2 s. */
  midClausePausesSec: number[]
  /** Pauses long enough to separate clauses or turns: over 1.2 s. */
  boundaryPausesSec: number[]
  syllableCount: number
}

export interface FluencyEstimate extends SpeechAnalysis {
  prunedSpeechRateSpm: number
  meanLengthOfRun: number
  midClausePausesPerMin: number
}

export const PAUSE_MIN_SEC = 0.25
export const BOUNDARY_PAUSE_MIN_SEC = 1.2

export const FRAMES_PER_SEC = 100
/** Below this level even the loudest part of a recording is treated as silence. */
const MIN_PEAK_RMS = 0.003
/** Shorter bursts are clicks or bumps, not speech. */
const MIN_BURST_FRAMES = 4
/** Syllable nuclei are at least ~110 ms apart. */
const MIN_PEAK_DISTANCE_FRAMES = 11
/** The dip between two nuclei must fall below this share of the lower one. */
const MAX_DIP_RATIO = 0.8

export interface Span {
  /** Frame indices; `end` is exclusive. */
  start: number
  end: number
}

export function frameRms(samples: ArrayLike<number>, sampleRate: number): number[] {
  const size = sampleRate / FRAMES_PER_SEC
  const count = Math.floor(samples.length / size)
  return Array.from({ length: count }, (_, frame) => {
    const start = Math.round(frame * size)
    const end = Math.round((frame + 1) * size)
    let sum = 0
    for (let i = start; i < end; i++) sum += samples[i]! ** 2
    return Math.sqrt(sum / (end - start))
  })
}

const percentile = (sorted: readonly number[], share: number) =>
  sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))] ?? 0

/** Level separating speech from background, adapted to the recording; `null` if silent. */
export function speechThreshold(rms: readonly number[]): number | null {
  const sorted = [...rms].sort((a, b) => a - b)
  const floor = percentile(sorted, 0.1)
  const peak = percentile(sorted, 0.95)
  // A short utterance in a long recording may not reach the 95th percentile.
  const loudest = Math.max(peak, (sorted.at(-1) ?? 0) / 2)
  if (loudest < MIN_PEAK_RMS) return null
  // The cap matters when there are hardly any pauses and the "floor" is speech itself.
  return Math.min(Math.max(floor * 3, loudest * 0.06), loudest * 0.25)
}

export function findSpeechSpans(rms: readonly number[], threshold: number): Span[] {
  const spans: Span[] = []
  let start = -1
  for (let i = 0; i <= rms.length; i++) {
    const isSpeech = i < rms.length && rms[i]! > threshold
    if (isSpeech && start < 0) start = i
    if (!isSpeech && start >= 0) {
      if (i - start >= MIN_BURST_FRAMES) spans.push({ start, end: i })
      start = -1
    }
  }
  return spans
}

/** Moving average over 50 ms, which removes pitch ripple but keeps syllables apart. */
function smooth(values: readonly number[]): number[] {
  const radius = 2
  return values.map((_, i) => {
    const window = values.slice(Math.max(0, i - radius), i + radius + 1)
    return window.reduce((sum, value) => sum + value, 0) / window.length
  })
}

function countSyllables(envelope: readonly number[], threshold: number): number {
  let count = 0
  let peak = 0
  let peakFrame = -Infinity
  let dip = Infinity
  for (let i = 1; i < envelope.length - 1; i++) {
    const level = envelope[i]!
    dip = Math.min(dip, level)
    const isLocalPeak = level > threshold && level >= envelope[i - 1]! && level > envelope[i + 1]!
    if (!isLocalPeak) continue
    const isSeparate =
      i - peakFrame >= MIN_PEAK_DISTANCE_FRAMES && dip < MAX_DIP_RATIO * Math.min(peak, level)
    if (count === 0 || isSeparate) count++
    // Within one syllable, keep the higher peak as its nucleus.
    else if (level <= peak) continue
    peak = level
    peakFrame = i
    dip = level
  }
  return count
}

/** Speech that began this long before the reply was due is the tail of what was played. */
const EARLY_START_FRAMES = 15
/** An early start counts as a reply only if it goes on for this long. */
const MIN_OVERLAP_FRAMES = 40

/**
 * When speech begins after `fromMs`, in milliseconds from `fromMs`; 0 for a reply that began
 * early and went on, and `null` if there was none. What was heard before `fromMs`, such as a
 * prompt played through the speaker, does not count.
 */
export function findSpeechOnsetMs(
  samples: ArrayLike<number>,
  sampleRate: number,
  fromMs = 0,
): number | null {
  const from = Math.round((fromMs / 1000) * FRAMES_PER_SEC)
  const rms = frameRms(samples, sampleRate)
  // The prompt may be louder than the reply, so the level is judged from the reply alone.
  const window = rms.slice(Math.max(0, from - EARLY_START_FRAMES))
  const threshold = speechThreshold(window)
  if (threshold === null) return null
  const reply = findSpeechSpans(rms, threshold).find(
    ({ start, end }) => start >= from - EARLY_START_FRAMES || end >= from + MIN_OVERLAP_FRAMES,
  )
  return reply ? (Math.max(0, reply.start - from) * 1000) / FRAMES_PER_SEC : null
}

export interface SpeechSegment {
  /** A hesitation is a mid-clause pause; a boundary separates clauses or turns. */
  kind: 'speech' | 'hesitation' | 'boundary'
  startSec: number
  endSec: number
}

/**
 * Where speech and pauses lie, for display. Uses the same detection as `analyzeSpeech`, and
 * begins with the first speech sound. Empty when the recording contains no speech.
 */
export function segmentSpeech(samples: ArrayLike<number>, sampleRate: number): SpeechSegment[] {
  const rms = frameRms(samples, sampleRate)
  const threshold = speechThreshold(rms)
  const spans = threshold === null ? [] : findSpeechSpans(rms, threshold)
  const origin = spans[0]?.start ?? 0
  const toSec = (frame: number) => (frame - origin) / FRAMES_PER_SEC
  const segments: SpeechSegment[] = []
  spans.forEach((span, i) => {
    const previous = spans[i - 1]
    const pauseSec = previous ? (span.start - previous.end) / FRAMES_PER_SEC : 0
    const last = segments.at(-1)
    if (last && pauseSec <= PAUSE_MIN_SEC) {
      last.endSec = toSec(span.end)
      return
    }
    if (last) {
      const kind = pauseSec > BOUNDARY_PAUSE_MIN_SEC ? 'boundary' : 'hesitation'
      segments.push({ kind, startSec: last.endSec, endSec: toSec(span.start) })
    }
    segments.push({ kind: 'speech', startSec: toSec(span.start), endSec: toSec(span.end) })
  })
  return segments
}

/** Returns `null` when the recording contains no speech. */
export function analyzeSpeech(
  samples: ArrayLike<number>,
  sampleRate: number,
): SpeechAnalysis | null {
  const rms = frameRms(samples, sampleRate)
  const threshold = speechThreshold(rms)
  if (threshold === null) return null

  const spans = findSpeechSpans(rms, threshold)
  const first = spans[0]
  const last = spans.at(-1)
  if (!first || !last) return null

  const pausesSec = spans
    .slice(1)
    .map((span, i) => (span.start - spans[i]!.end) / FRAMES_PER_SEC)
    .filter((pause) => pause > PAUSE_MIN_SEC)
  return {
    speakingDurationSec: (last.end - first.start) / FRAMES_PER_SEC,
    midClausePausesSec: pausesSec.filter((pause) => pause <= BOUNDARY_PAUSE_MIN_SEC),
    boundaryPausesSec: pausesSec.filter((pause) => pause > BOUNDARY_PAUSE_MIN_SEC),
    syllableCount: countSyllables(smooth(rms.slice(first.start, last.end)), threshold),
  }
}

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0)

/** Time actually spent speaking, without the pauses. */
export const detectedSpeechSec = (analysis: SpeechAnalysis) =>
  analysis.speakingDurationSec - sum(analysis.midClausePausesSec) - sum(analysis.boundaryPausesSec)

/** Treats two recordings as one turn. The gap between them ends a run but takes no time. */
export function joinAnalyses(first: SpeechAnalysis, second: SpeechAnalysis): SpeechAnalysis {
  return {
    speakingDurationSec: first.speakingDurationSec + second.speakingDurationSec,
    midClausePausesSec: [...first.midClausePausesSec, ...second.midClausePausesSec],
    boundaryPausesSec: [...first.boundaryPausesSec, 0, ...second.boundaryPausesSec],
    syllableCount: first.syllableCount + second.syllableCount,
  }
}

/** Speech analysis plus the fluency metrics derived from it. */
export function estimateFluency(
  samples: ArrayLike<number>,
  sampleRate: number,
): FluencyEstimate | null {
  const analysis = analyzeSpeech(samples, sampleRate)
  return analysis && withFluency(analysis)
}

export function withFluency(analysis: SpeechAnalysis): FluencyEstimate {
  return {
    ...analysis,
    ...computeSpeechFluency(
      analysis.syllableCount,
      analysis.speakingDurationSec,
      analysis.midClausePausesSec,
      PAUSE_MIN_SEC,
      analysis.boundaryPausesSec.length,
    ),
  }
}
