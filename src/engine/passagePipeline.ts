import type { LanguagePack } from './types'
import { type TargetBand, verifyLexicalCoverage } from './verifier'

/**
 * What the generator is asked for. It is data, not wording, because the engine contains no
 * language; whoever implements the generator turns it into a prompt.
 */
export type PassageRequest =
  | { kind: 'draft'; topic: string; targetBand: TargetBand; minUnits: number; maxUnits: number }
  /** Replace just these words in `text`. */
  | { kind: 'replace_words'; text: string; unknownLemmas: readonly string[] }
  /** Everything is known already, but the band asks for a little that is new. */
  | { kind: 'add_new_words'; text: string }
  | { kind: 'fix_length'; text: string; minUnits: number; maxUnits: number }

export type GeneratePassage = (request: PassageRequest) => Promise<string>

/** A failure never carries the text, so an unverified passage cannot reach the screen. */
export type PipelineResult =
  | { ok: true; text: string; coverageRatio: number; attempts: number }
  | {
      ok: false
      reason: 'generator_failed' | 'coverage_not_reached' | 'length_not_reached'
      attempts: number
    }

export interface PipelineInput {
  topic: string
  generate: GeneratePassage
  knownLemmaSet: ReadonlySet<string>
  pack: LanguagePack
  targetBand: TargetBand
  /** Length in tokens. Without a minimum, a one-word text would pass any fluency check. */
  minUnits: number
  maxUnits: number
  maxRepairs?: number
}

/** Generate → Verify → Repair. */
export async function generateVerifiedPassage({
  topic,
  generate,
  knownLemmaSet,
  pack,
  targetBand,
  minUnits,
  maxUnits,
  maxRepairs = 2,
}: PipelineInput): Promise<PipelineResult> {
  let request: PassageRequest = { kind: 'draft', topic, targetBand, minUnits, maxUnits }
  let reason: 'coverage_not_reached' | 'length_not_reached' = 'coverage_not_reached'

  for (let attempts = 1; attempts <= maxRepairs + 1; attempts++) {
    let text: string
    try {
      text = (await generate(request)).trim()
    } catch {
      return { ok: false, reason: 'generator_failed', attempts }
    }

    const report = verifyLexicalCoverage(text, knownLemmaSet, pack, targetBand)
    const length = pack.tokenize(text).length
    const hasGoodLength = length >= minUnits && length <= maxUnits
    if (report.passesTargetBand && hasGoodLength) {
      return { ok: true, text, coverageRatio: report.coverageRatio, attempts }
    }

    if (!hasGoodLength) {
      reason = 'length_not_reached'
      request = { kind: 'fix_length', text, minUnits, maxUnits }
    } else {
      reason = 'coverage_not_reached'
      const isTooEasy = targetBand === 'i_plus_1' && report.classifiedBand === 'fluency'
      request = isTooEasy
        ? { kind: 'add_new_words', text }
        : { kind: 'replace_words', text, unknownLemmas: report.unknownLemmas }
    }
  }
  return { ok: false, reason, attempts: maxRepairs + 1 }
}
