import { THRESHOLDS } from './testFixtures'
import type { CoachCopy, FocusContext, LanguagePack, Level, LevelDefinition } from './types'

const level = (
  number: Level,
  words: number,
  patterns: number,
  speed: number | null,
  rtMs: number | null,
  cvrt: number | null,
  minMlr: number | null,
): LevelDefinition => ({
  level: number,
  titleL1: `level ${number}`,
  summaryL1: `summary ${number}`,
  automatedUnitsTarget: words,
  masteredPatternsTarget: patterns,
  minReadingSpeed: speed,
  minComprehensionRatio: speed === null ? null : 0.8,
  maxMeanRtMs: rtMs,
  maxCvrt: cvrt,
  minMlr,
})

const TEST_LEVELS = [
  level(0, 0, 0, null, null, null, null),
  level(1, 0, 0, 80, 1500, null, null),
  level(2, 2, 1, 100, 1200, 0.4, null),
  level(3, 4, 2, 120, 1000, 0.35, 4),
  level(4, 6, 3, 140, 900, 0.3, 5),
  level(5, 8, 4, 160, 780, 0.25, 6),
]

const focusCopy = (id: string) => (context: FocusContext) => ({
  headlineL1: `headline ${id}`,
  rationaleL1: `rationale ${id} ${context.nextLevel} ${context.dueCount}`,
})

const TEST_COPY: CoachCopy = {
  requirementLabels: {
    words: 'words',
    patterns: 'patterns',
    reading: 'reading',
    retrieval: 'retrieval',
    speaking: 'speaking',
  },
  requirementTargets: { reading: 'read well', retrieval: 'fast', speaking: 'flowing' },
  countOf: (current, target) => `${current} of ${target}`,
  closeness: (ratio) => (ratio === null ? 'not measured' : ratio === 1 ? 'met' : 'on the way'),
  focus: {
    reviews: focusCopy('reviews'),
    probe: focusCopy('probe'),
    patterns: focusCopy('patterns'),
    words: focusCopy('words'),
    retrieval: focusCopy('retrieval'),
    sounds: focusCopy('sounds'),
    reading: focusCopy('reading'),
    speaking: focusCopy('speaking'),
  },
  stepLabels: {
    words: 'words',
    patterns: 'patterns',
    reading: 'reading',
    shadowing: 'shadowing',
    speaking: 'speaking',
  },
  reasons: {
    unitDue: 'unit due',
    unitTrap: 'unit trap',
    unitNew: 'unit new',
    unitUntested: 'unit untested',
    patternDue: 'pattern due',
    patternBridge: (nextLevel) => `bridge to ${nextLevel}`,
    soundWeak: 'sound weak',
    soundRotation: 'sound rotation',
    passageNew: 'passage new',
    passageAgain: 'passage again',
  },
}

/** Minimal language for engine unit tests: words are their own lemmas. */
export const TEST_PACK: LanguagePack = {
  pairId: 'xx-yy',
  l1Code: 'xx',
  l2Code: 'yy',
  l1Dir: 'ltr',
  l2Dir: 'ltr',
  displayNameL1: 'test',
  scriptPolicy: 'native_only',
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
  levelScale: TEST_LEVELS,
  coachCopy: TEST_COPY,
  tokenize: (text) => text.match(/\p{L}+/gu) ?? [],
  lemmatize: (token) => token.toLowerCase(),
}
