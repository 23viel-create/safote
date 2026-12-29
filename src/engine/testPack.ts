import { THRESHOLDS } from './testFixtures'
import type {
  CoachCopy,
  FocusContext,
  FocusId,
  FoundationCardRef,
  LanguagePack,
  StageDefinition,
  TrackDefinition,
} from './types'

const TEST_TRACKS: TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'letters',
    descriptionL1: '',
    maxLevel: 10,
    lookaheadPolicy: 'unbounded',
    levelSources: [
      { kind: 'foundations', levelsPerItem: 2 },
      { kind: 'sounds', levelsPerItem: 1 },
    ],
  },
  {
    id: 'vocabulary',
    titleL1: 'vocabulary',
    descriptionL1: '',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'units', levelsPerItem: 1 },
      {
        kind: 'word_access',
        steps: [
          { maxMeanRtMs: 1500, maxCvrt: null },
          { maxMeanRtMs: 1200, maxCvrt: 0.4 },
        ],
      },
    ],
  },
  {
    id: 'patterns',
    titleL1: 'patterns',
    descriptionL1: '',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'foundations', levelsPerItem: 1 },
      { kind: 'patterns', levelsPerItem: 1 },
    ],
  },
  {
    id: 'reading',
    titleL1: 'reading',
    descriptionL1: '',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'reading_speed', steps: [80, 100, 120, 140] },
      { kind: 'passages', levelsPerItem: 1 },
    ],
  },
  {
    id: 'speaking',
    titleL1: 'speaking',
    descriptionL1: '',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'run_length', steps: [3, 4, 5, 6] },
      { kind: 'sessions', blocks: ['speaking', 'shadowing'], levelsPerItem: 0.5, maxLevels: 2 },
    ],
  },
]

/** Stage n takes n-1 levels, twice that for words; letters join only at stage 3. */
const TEST_STAGES: StageDefinition[] = Array.from({ length: 12 }, (_, i) => ({
  stage: i + 1,
  titleL1: `stage ${i + 1}`,
  summaryL1: '',
  requiredTrackLevels: {
    letters_sounds: Math.max(0, i - 1),
    vocabulary: 2 * i,
    patterns: i,
    reading: i,
    speaking: i,
  },
}))

const card = (
  id: string,
  trackId: FoundationCardRef['trackId'],
  order: number,
  relatedTags: string[] = [],
): FoundationCardRef => ({
  id,
  trackId,
  order,
  targetTrackLevel: order,
  titleL1: `card ${id}`,
  relatedTags,
})

export const TEST_CARDS: readonly FoundationCardRef[] = [
  card('letters-1', 'letters_sounds', 1, ['sound:weak']),
  card('letters-2', 'letters_sounds', 2, ['trap:silent', 'unit:quite']),
  card('grammar-1', 'patterns', 3, ['pattern:new']),
  card('grammar-2', 'patterns', 4),
]

const focusCopy = (id: FocusId) => (context: FocusContext) => ({
  headlineL1: `headline ${context.cardTitleL1 ?? id}`,
  rationaleL1: `rationale ${id} ${context.nextStage} ${context.dueCount}`,
})

const TEST_COPY: CoachCopy = {
  focus: {
    reviews: focusCopy('reviews'),
    probe: focusCopy('probe'),
    foundations: focusCopy('foundations'),
    patterns: focusCopy('patterns'),
    words: focusCopy('words'),
    retrieval: focusCopy('retrieval'),
    sounds: focusCopy('sounds'),
    reading: focusCopy('reading'),
    speaking: focusCopy('speaking'),
  },
  stepLabels: {
    foundation: 'foundation',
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
    patternBridge: (nextStage) => `bridge to ${nextStage}`,
    foundation: (nextStage) => `card for ${nextStage}`,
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
  tracks: TEST_TRACKS,
  stages: TEST_STAGES,
  coachCopy: TEST_COPY,
  tokenize: (text) => text.match(/\p{L}+/gu) ?? [],
  lemmatize: (token) => token.toLowerCase(),
}
