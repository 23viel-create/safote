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
