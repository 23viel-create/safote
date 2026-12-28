import type { LanguagePack } from '../../engine/types'

/** Decimal/grouped numbers first, then words with internal apostrophes or hyphens. */
const TOKEN_PATTERN = /\d+(?:[.,]\d+)+|[\p{L}\p{M}\p{N}]+(?:['-][\p{L}\p{M}\p{N}]+)*/gu

/** Lowercased surface tokens. Lemmatization arrives with the lexical verifier. */
function tokenizeEnglish(text: string): string[] {
  return text.replace(/[‘’]/g, "'").toLowerCase().match(TOKEN_PATTERN) ?? []
}

export const heEnPack: LanguagePack = {
  pairId: 'he-en',
  l1Code: 'he',
  l2Code: 'en',
  l1Dir: 'rtl',
  l2Dir: 'ltr',
  displayNameL1: 'עברית ← אנגלית',
  readingSpeedUnit: 'wpm',
  trapTags: ['vowel_choice', 'silent_e', 'preposition', 'calque', 'phoneme_pair'],
  thresholds: {
    fluencyCoverageMin: 0.98,
    fluencyCoverageMax: 1,
    iPlusOneCoverageMin: 0.95,
    iPlusOneCoverageMax: 0.98,
    automatedRtMaxMs: 780,
    automatedCvrtMax: 0.25,
    automatedAccuracyMin: 0.92,
    comprehensionGateMin: 0.8,
  },
  tokenize: tokenizeEnglish,
}
