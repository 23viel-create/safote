import { containsLemmaRun, toLemmas } from './lemmas'
import type { ComprehensionQuestion, LanguagePack, PhraseChunk } from './types'

/** Index of the phrase being spoken; it stays active until the next one starts. −1 before the first. */
export function findActivePhrase(
  phrases: readonly Pick<PhraseChunk, 'startMs'>[],
  currentTimeMs: number,
): number {
  let active = -1
  while (active + 1 < phrases.length && phrases[active + 1]!.startMs <= currentTimeMs) active++
  return active
}

export interface PacedPhrase {
  startMs: number
  durationMs: number
}

/** The audio's own rhythm without gaps or lead-in, as a timeline for silent reading. */
export function buildPacerTimeline(
  phrases: readonly Pick<PhraseChunk, 'startMs' | 'endMs'>[],
): PacedPhrase[] {
  const originMs = phrases[0]?.startMs ?? 0
  return phrases.map((phrase, i) => ({
    startMs: phrase.startMs - originMs,
    durationMs: (phrases[i + 1]?.startMs ?? phrase.endMs) - phrase.startMs,
  }))
}

/** How many times faster than `timeline` the pacer must run to reach `targetPerMin`. */
export function pacerRate(
  timeline: readonly PacedPhrase[],
  unitCount: number,
  targetPerMin: number,
): number {
  const last = timeline.at(-1)
  if (!last || unitCount === 0) return 1
  const naturalPerMin = unitCount / ((last.startMs + last.durationMs) / 60_000)
  return targetPerMin / naturalPerMin
}

/** Anything this many times faster than the fastest pacer is skipping, not reading. */
const MAX_PLAUSIBLE_FACTOR = 2.5

export function isPlausibleReading(
  unitCount: number,
  elapsedMs: number,
  { pacerSpeed }: Pick<LanguagePack, 'pacerSpeed'>,
): boolean {
  return unitCount / (elapsedMs / 60_000) <= pacerSpeed.max * MAX_PLAUSIBLE_FACTOR
}

const CLAUSE_END = /(?<=[.!?…。！？؟\u1362\u1367\u0964\u0965\u037e,;:،؛\u1363-\u1366]["'”’)\]]*)\s+/u

const UNSPACED_CLAUSE_END = /(?<=[。！？，；：…][”’」』）]*)(?![。！？，；：…”’」』）])/u

/** The same for a script without spaces, whose words are found with `tokenize`. */
export function chunkUnspacedPhrases(
  text: string,
  tokenize: (text: string) => string[],
  maxWords = 5,
): string[] {
  return text
    .replace(/\s+/g, '')
    .split(UNSPACED_CLAUSE_END)
    .filter(Boolean)
    .flatMap((clause) => divideUnspaced(clause, tokenize(clause), maxWords))
}

function divideUnspaced(clause: string, words: readonly string[], maxWords: number): string[] {
  const count = Math.max(1, Math.ceil(words.length / maxWords))
  let end = 0
  return Array.from({ length: count }, (_, i) => {
    const start = end
    // The last part also takes the punctuation; one in between ends with its last word.
    if (i === count - 1) return clause.slice(start)
    const from = Math.round((i * words.length) / count)
    const to = Math.round(((i + 1) * words.length) / count)
    for (const word of words.slice(from, to)) end = clause.indexOf(word, end) + word.length
    return clause.slice(start, end)
  })
}

/**
 * The same where sentences have no closing sign, as in Thai: every line of the text is one
 * sentence. A space divides clauses and is part of the text, so it stays at the end of its phrase.
 */
export function chunkMarkedSentences(
  text: string,
  tokenize: (text: string) => string[],
  maxWords = 5,
): Required<Pick<PhraseChunk, 'text' | 'endsSentence'>>[] {
  const lines = text.split(/\n+/).map((line) => line.trim().replace(/\s+/g, ' ')).filter(Boolean)
  return lines.flatMap((line, at) => {
    const sentence = at < lines.length - 1 ? `${line} ` : line
    const phrases = sentence
      .split(/(?<= )/)
      .flatMap((clause) => divideUnspaced(clause, tokenize(clause), maxWords))
    return phrases.map((phrase, i) => ({ text: phrase, endsSentence: i === phrases.length - 1 }))
  })
}

/** Splits running text into phrases of a few words, never across punctuation. */
export function chunkPhrases(text: string, maxWords = 5): string[] {
  return text
    .trim()
    .split(CLAUSE_END)
    .flatMap((clause) => {
      const words = clause.split(/\s+/).filter(Boolean)
      // Even sizes avoid leaving a single word behind.
      const count = Math.ceil(words.length / maxWords)
      return Array.from({ length: count }, (_, i) =>
        words
          .slice(
            Math.round((i * words.length) / count),
            Math.round(((i + 1) * words.length) / count),
          )
          .join(' '),
      )
    })
}

export interface ComprehensionResult {
  /** Expected concepts found, over all questions (0–1). */
  ratio: number
  passed: boolean
}

/** Scores open answers by concept, ignoring inflection and word order. */
export function scoreComprehension(
  questions: readonly ComprehensionQuestion[],
  answers: readonly string[],
  pack: LanguagePack,
): ComprehensionResult {
  let expected = 0
  let found = 0
  questions.forEach((question, i) => {
    const answer = toLemmas(answers[i] ?? '', pack)
    for (const keywords of question.expectedConcepts) {
      expected++
      if (keywords.some((keyword) => containsLemmaRun(answer, toLemmas(keyword, pack)))) found++
    }
  })
  const ratio = expected === 0 ? 0 : found / expected
  return { ratio, passed: ratio >= pack.thresholds.comprehensionGateMin }
}
