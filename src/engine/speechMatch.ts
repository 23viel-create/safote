import {
  FRAMES_PER_SEC,
  type Span,
  analyzeSpeech,
  detectedSpeechSec,
  findSpeechSpans,
  frameRms,
  speechThreshold,
} from './vad'

/**
 * Whether something that was said resembles what was asked for. Two ways: comparing the words
 * that a recognizer wrote down, or comparing rhythm when there is none. Neither knows how well a
 * sound was pronounced, and neither says so.
 */

/** From this similarity on, an attempt is accepted. */
export const SPEECH_PASS_RATIO = 0.5

// ---------------------------------------------------------------- words

/** Marks that depend on the letter under them are part of the spelling in some scripts. */
const REMOVABLE_MARKS =
  /(?![\u3099\u309a])(?=[\p{Script=Inherited}\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Ethiopic}])\p{M}/gu
/** Inside a word these are spelling habits; dropping them joins its two halves. */
const INNER_SIGNS = /(?<=\p{L})['’ʼ׳״"](?=\p{L})/gu
/** Scripts without spaces, where a character is the smallest piece that can be compared. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u
const PIECES = /[\p{L}\p{M}\p{N}]+/gu

/** Text without case, punctuation, points or accents, as the pieces to compare. */
export function spokenTokens(text: string): string[] {
  const plain = text
    .normalize('NFKD')
    .replace(REMOVABLE_MARKS, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(INNER_SIGNS, '')
  return (plain.match(PIECES) ?? []).flatMap((piece) =>
    UNSPACED.test(piece) ? splitUnspaced(piece) : [piece],
  )
}

/** Each character on its own, while a foreign word or number inside stays whole. */
const splitUnspaced = (piece: string): string[] =>
  piece.match(/[\p{Script=Latin}\p{N}]+|[^\p{Script=Latin}\p{N}]\p{M}*/gu) ?? []

export function levenshtein(a: readonly string[], b: readonly string[]): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  a.forEach((left, i) => {
    const next = [i + 1]
    b.forEach((right, j) => {
      next.push(Math.min(row[j + 1]! + 1, next[j]! + 1, row[j]! + (left === right ? 0 : 1)))
    })
    row = next
  })
  return row[b.length]!
}

/** 1 for the same letters, 0 for nothing in common. */
export function textSimilarity(a: string, b: string): number {
  const [left, right] = [[...a], [...b]]
  const longest = Math.max(left.length, right.length)
  return longest === 0 ? 1 : 1 - levenshtein(left, right) / longest
}

/** Two spellings or forms of one word still count as that word. */
const SAME_WORD_MIN = 0.66

/** Pairs up two rows of tokens in order; the result says for each target token whether it was said. */
function alignTokens(target: readonly string[], said: readonly string[]): boolean[] {
  const isSame = (i: number, j: number) =>
    target[i] === said[j] ||
    (Math.min(target[i]!.length, said[j]!.length) > 2 &&
      textSimilarity(target[i]!, said[j]!) >= SAME_WORD_MIN)
  const best = Array.from({ length: target.length + 1 }, () => Array<number>(said.length + 1).fill(0))
  for (let i = target.length - 1; i >= 0; i--) {
    for (let j = said.length - 1; j >= 0; j--) {
      best[i]![j] = isSame(i, j)
        ? 1 + best[i + 1]![j + 1]!
        : Math.max(best[i + 1]![j]!, best[i]![j + 1]!)
    }
  }
  const isSaid = target.map(() => false)
  for (let i = 0, j = 0; i < target.length && j < said.length; ) {
    if (isSame(i, j)) {
      isSaid[i++] = true
      j++
    } else if (best[i + 1]![j]! >= best[i]![j + 1]!) i++
    else j++
  }
  return isSaid
}

export interface SpokenWord {
  /** As written in the target, with the punctuation that touches it. */
  text: string
  isMatched: boolean
}

export interface TextMatch {
  /** 0 to 1. */
  similarity: number
  isAccepted: boolean
  /** The whole target in order; joined together it is the target again. */
  words: SpokenWord[]
}

/** The words of a text, or its characters where there are no spaces, with all that lies between. */
const displayPieces = (text: string): string[] =>
  UNSPACED.test(text)
    ? (text.match(/[^\p{L}\p{N}]*[\p{Script=Latin}\p{N}]+\P{L}*|[^\p{L}]*\p{L}\p{M}*[^\p{L}\p{N}]*/gu) ?? [text])
    : (text.match(/\S+\s*/g) ?? [])

/**
 * Compares a target with what a recognizer wrote. Half of the similarity is the share of words
 * the two have in common, and half is how close the letters are, so neither one misheard word
 * nor another spelling decides alone.
 */
export function matchTranscript(target: string, transcript: string): TextMatch {
  const wanted = spokenTokens(target)
  const said = spokenTokens(transcript)
  const isSaid = alignTokens(wanted, said)
  const common = isSaid.filter(Boolean).length
  const overlap = wanted.length + said.length === 0 ? 0 : (2 * common) / (wanted.length + said.length)
  const letters = said.length === 0 ? 0 : textSimilarity(wanted.join(''), said.join(''))
  const similarity = (overlap + letters) / 2

  let at = 0
  const words = displayPieces(target).map((text): SpokenWord => {
    const count = spokenTokens(text).length
    const flags = isSaid.slice(at, (at += count))
    // A piece of punctuation is neither said nor missed.
    return { text, isMatched: flags.length === 0 || flags.filter(Boolean).length * 2 >= flags.length }
  })
  return { similarity, isAccepted: similarity >= SPEECH_PASS_RATIO, words }
}

/** The best of several guesses of the recognizer. `null` when it understood nothing. */
export function matchBestTranscript(
  target: string,
  transcripts: readonly string[],
): TextMatch | null {
  return transcripts
    .filter((transcript) => spokenTokens(transcript).length > 0)
    .map((transcript) => matchTranscript(target, transcript))
    .reduce<TextMatch | null>(
      (best, match) => (best && best.similarity >= match.similarity ? best : match),
      null,
    )
}

// ---------------------------------------------------------------- rhythm

/** Less than this is a tap on the table or a cough. */
const MIN_ACTIVE_SEC = 0.25
/** The loudest part of speech stands out from its background; a fan or a hum does not. */
const MIN_CONTRAST = 3

/** Recorded samples, or decoded ones. */
export interface Sound {
  samples: ArrayLike<number>
  sampleRate: number
}

/** Seconds of actual speech, or `null` when a recording holds none worth judging. */
export function activeSpeechSec({ samples, sampleRate }: Sound): number | null {
  const analysis = analyzeSpeech(samples, sampleRate)
  if (!analysis) return null
  const sorted = frameRms(samples, sampleRate).sort((a, b) => a - b)
  const quiet = sorted[Math.floor(sorted.length * 0.1)] ?? 0
  const loud = sorted[Math.floor(sorted.length * 0.95)] ?? 0
  const loudest = Math.max(loud, (sorted.at(-1) ?? 0) / 2)
  if (loudest < quiet * MIN_CONTRAST) return null
  const seconds = detectedSpeechSec(analysis)
  return seconds >= MIN_ACTIVE_SEC ? seconds : null
}

/** Points that every recording is stretched to, so that a slower speaker can be compared. */
const ENVELOPE_POINTS = 60
/** How far apart the same syllable may lie in two recordings, as a share of the whole. */
const WARP_SHARE = 0.06
/**
 * Any two sentences rise and fall a little alike once such shifts are allowed. Only what goes
 * beyond that counts. Measured on 36 sentences in three languages, each in three voices: the
 * same sentence in another voice passed every time, half of it or a fragment almost never. A
 * different sentence of about the same length still passes more often than not, so this
 * is a check of length and beat and must not be called more than that.
 */
const CHANCE_LIKENESS = 0.65

/** Loudness over time from the first to the last speech sound, without pauses at the edges. */
function speechEnvelope({ samples, sampleRate }: Sound): { points: number[]; sec: number } | null {
  const rms = frameRms(samples, sampleRate)
  const threshold = speechThreshold(rms)
  if (threshold === null) return null
  const spans: Span[] = findSpeechSpans(rms, threshold)
  const first = spans[0]
  const last = spans.at(-1)
  if (!first || !last) return null
  // The ear hears ratios, so a loud voice and a soft one get the same shape.
  const levels = rms
    .slice(first.start, last.end)
    .map((level) => Math.log(Math.max(level, threshold / 2) / (threshold / 2)))
  const width = levels.length / ENVELOPE_POINTS
  const points = Array.from({ length: ENVELOPE_POINTS }, (_, i) => {
    const from = Math.floor(i * width)
    const part = levels.slice(from, Math.max(from + 1, Math.ceil((i + 1) * width)))
    return part.reduce((sum, level) => sum + level, 0) / part.length
  })
  return { points, sec: levels.length / FRAMES_PER_SEC }
}

function standardize(values: readonly number[]): number[] {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length
  const deviation = Math.sqrt(
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length,
  )
  return values.map((value) => (deviation < 1e-6 ? 0 : (value - mean) / deviation))
}

/**
 * How alike two loudness curves are, from 0 to 1, where each point may look for its partner a
 * little earlier or later. It is the correlation along the best such path.
 */
function cadenceSimilarity(a: readonly number[], b: readonly number[]): number {
  const [left, right] = [standardize(a), standardize(b)]
  if (left.every((value) => value === 0) || right.every((value) => value === 0)) return 0
  const count = left.length
  const band = Math.ceil(count * WARP_SHARE)
  const cell = (i: number, j: number) => (left[i]! - right[j]!) ** 2
  let row: { cost: number; steps: number }[] = []
  for (let i = 0; i < count; i++) {
    const next: { cost: number; steps: number }[] = []
    for (let j = Math.max(0, i - band); j <= Math.min(count - 1, i + band); j++) {
      const from = [row[j - 1], row[j], next[j - 1]].filter((entry) => entry !== undefined)
      const before = from.reduce((low, entry) => (entry.cost < low.cost ? entry : low), from[0] ?? { cost: 0, steps: 0 })
      next[j] = { cost: before.cost + cell(i, j), steps: before.steps + 1 }
    }
    row = next
  }
  const { cost, steps } = row[count - 1]!
  // For standardized values, half the mean square difference is one minus the correlation.
  const likeness = 1 - cost / steps / 2
  return Math.min(1, Math.max(0, (likeness - CHANCE_LIKENESS) / (1 - CHANCE_LIKENESS)))
}

export interface RhythmMatch {
  /** 0 to 1; 0 when there was no speech. */
  similarity: number
  hasSpeech: boolean
  isAccepted: boolean
  /** The shorter length as a share of the longer one. */
  durationRatio: number
  cadence: number
}

/**
 * Compares the rhythm of an attempt with that of the model, on the device and without knowing
 * any words. It tells speech of about the right length and beat from a mumble or half a
 * sentence; it cannot tell one word from another with the same beat.
 */
export function matchRhythm(attempt: Sound, model: Sound): RhythmMatch {
  const none = { similarity: 0, isAccepted: false, durationRatio: 0, cadence: 0 }
  if (activeSpeechSec(attempt) === null) return { ...none, hasSpeech: false }
  const [own, wanted] = [speechEnvelope(attempt), speechEnvelope(model)]
  if (!own || !wanted) return { ...none, hasSpeech: own !== null }
  const durationRatio = Math.min(own.sec, wanted.sec) / Math.max(own.sec, wanted.sec)
  const cadence = cadenceSimilarity(own.points, wanted.points)
  const similarity = (durationRatio + cadence) / 2
  return {
    similarity,
    hasSpeech: true,
    // A piece of the sentence with a perfect beat is still a piece.
    isAccepted: similarity >= SPEECH_PASS_RATIO && durationRatio >= MIN_DURATION_RATIO,
    durationRatio,
    cadence,
  }
}

/** A learner may take twice as long as the model, but not more. */
const MIN_DURATION_RATIO = 0.4
