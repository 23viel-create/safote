import { THRESHOLDS } from './testFixtures'
import type { LanguagePack } from './types'

/** Minimal language for engine unit tests: words are their own lemmas. */
export const TEST_PACK: LanguagePack = {
  pairId: 'xx-yy',
  l1Code: 'xx',
  l2Code: 'yy',
  l1Dir: 'ltr',
  l2Dir: 'ltr',
  displayNameL1: 'test',
  readingSpeedUnit: 'wpm',
  trapTags: [],
  spokenTrapTags: [],
  pacerSpeed: { min: 120, max: 220, step: 10, initial: 170 },
  thresholds: THRESHOLDS,
  milestoneTargets: {
    automatedUnits: 1,
    readingSpeedGain: 0.25,
    meanLengthOfRunGain: 0.25,
    midClausePauseReduction: 0.25,
  },
  tokenize: (text) => text.match(/\p{L}+/gu) ?? [],
  lemmatize: (token) => token.toLowerCase(),
}
