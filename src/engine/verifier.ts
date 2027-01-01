import type { LanguagePack } from './types'

export type TargetBand = 'fluency' | 'i_plus_1'
export type CoverageBand = TargetBand | 'too_hard'

export interface CoverageReport {
  totalCountedTokens: number
  knownTokenCount: number
  /** 0–1; 0 when the text has nothing to count. */
  coverageRatio: number
  classifiedBand: CoverageBand
  passesTargetBand: boolean
  /** Unique lemmas, most frequent first; ties keep reading order. */
  unknownLemmas: string[]
}

export interface CoverageOptions {
  /**
   * Leave out unknown capitalized words that are not at the start of a sentence or
   * quotation. Unsuitable for languages that capitalize common nouns.
   */
  skipProperNouns?: boolean
}

/** Points after which a capital letter is expected and so says nothing about names. */
const CAPITALIZATION_POINT = /[.!?…。！？؟\u1362\u1367\u0964\u0965\u037e]+["'”’)\]]*\s+|["“”„«»:]|\n+/u

function startsWithCapital(token: string): boolean {
  const first = [...token][0] ?? ''
  return first !== first.toLowerCase()
}

function classify(coverageRatio: number, thresholds: LanguagePack['thresholds']): CoverageBand {
  if (coverageRatio >= thresholds.fluencyCoverageMin) return 'fluency'
  if (coverageRatio >= thresholds.iPlusOneCoverageMin) return 'i_plus_1'
  return 'too_hard'
}

/**
 * @param knownLemmaSet Lemmas in the form `pack.lemmatize` returns.
 */
export function verifyLexicalCoverage(
  text: string,
  knownLemmaSet: ReadonlySet<string>,
  pack: LanguagePack,
  targetBand: TargetBand,
  { skipProperNouns = false }: CoverageOptions = {},
): CoverageReport {
  const segments = skipProperNouns ? text.split(CAPITALIZATION_POINT) : [text]
  const unknownCounts = new Map<string, number>()
  let totalCountedTokens = 0
  let knownTokenCount = 0

  for (const segment of segments) {
    pack.tokenize(segment).forEach((token, index) => {
      if (pack.isIgnorableToken?.(token)) return
      const lemma = pack.lemmatize(token)
      if (knownLemmaSet.has(lemma)) {
        totalCountedTokens++
        knownTokenCount++
        return
      }
      if (skipProperNouns && index > 0 && startsWithCapital(token)) return
      totalCountedTokens++
      unknownCounts.set(lemma, (unknownCounts.get(lemma) ?? 0) + 1)
    })
  }

  const coverageRatio = totalCountedTokens === 0 ? 0 : knownTokenCount / totalCountedTokens
  const classifiedBand = classify(coverageRatio, pack.thresholds)
  return {
    totalCountedTokens,
    knownTokenCount,
    coverageRatio,
    classifiedBand,
    passesTargetBand: classifiedBand === targetBand,
    unknownLemmas: [...unknownCounts].sort(([, a], [, b]) => b - a).map(([lemma]) => lemma),
  }
}
