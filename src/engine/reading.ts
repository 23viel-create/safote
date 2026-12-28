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

/** Timeline for silent reading: the audio's own rhythm, `speedRatio` times as fast. */
export function buildPacerTimeline(
  phrases: readonly Pick<PhraseChunk, 'startMs' | 'endMs'>[],
  speedRatio: number,
): PacedPhrase[] {
  const originMs = phrases[0]?.startMs ?? 0
  return phrases.map((phrase, i) => {
    const nextStartMs = phrases[i + 1]?.startMs ?? phrase.endMs
    return {
      startMs: (phrase.startMs - originMs) / speedRatio,
      durationMs: (nextStartMs - phrase.startMs) / speedRatio,
    }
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
