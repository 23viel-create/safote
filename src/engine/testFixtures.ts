import { createFsrsState } from './fsrs'
import type {
  DailySessionLog,
  FoundationLessonProgress,
  FoundationStatus,
  LanguagePack,
  LexicalUnit,
  ReadingPassage,
  SentencePatternProgress,
  WeeklyTransferProbe,
} from './types'

/** Shared by engine unit tests only. */
export const THRESHOLDS: LanguagePack['thresholds'] = {
  fluencyCoverageMin: 0.98,
  fluencyCoverageMax: 1,
  iPlusOneCoverageMin: 0.95,
  iPlusOneCoverageMax: 0.98,
  automatedRtMaxMs: 780,
  automatedCvrtMax: 0.25,
  automatedAccuracyMin: 0.92,
  comprehensionGateMin: 0.8,
}

export const START = new Date('2026-01-01T08:00:00.000Z')

export const daysAfterStart = (days: number) => new Date(START.getTime() + days * 86_400_000)

export function makeUnit(overrides: Partial<LexicalUnit> = {}): LexicalUnit {
  return {
    id: 'u1',
    pairId: 'xx-yy',
    text: 'unit',
    glossL1: 'gloss',
    introducedAtIso: START.toISOString(),
    fsrs: createFsrsState(),
    recentRtMs: [],
    recentOutcomes: [],
    meanRtMs: null,
    cvrt: null,
    stage: 'declarative',
    firstAutomatedIso: null,
    ...overrides,
  }
}

export function makePattern(
  overrides: Partial<SentencePatternProgress> = {},
): SentencePatternProgress {
  return {
    id: 'p1',
    pairId: 'xx-yy',
    introducedAtIso: START.toISOString(),
    stage: 'declarative',
    fsrs: createFsrsState(),
    recentOutcomes: [],
    firstAutomatedIso: null,
    ...overrides,
  }
}

export function makePassage(id: string, verifiedCoverage = 1): ReadingPassage {
  return {
    id,
    pairId: 'xx-yy',
    title: id,
    unitCount: 10,
    verifiedCoverage,
    audioUrl: '',
    phrases: [],
    shadowingSentenceIndices: [],
    speakingPromptL1: '',
    speakingCues: [],
    comprehensionQuestions: [],
  }
}

export function makeProbe(overrides: Partial<WeeklyTransferProbe> = {}): WeeklyTransferProbe {
  return {
    pairId: 'xx-yy',
    weekNumber: 0,
    dateIso: START.toISOString(),
    passageId: 'x',
    isPassageUnseen: true,
    unseenReadingSpeed: null,
    readingSpeedUnit: 'wpm',
    comprehensionRatio: 1,
    semanticMeanRtMs: null,
    semanticCvrt: null,
    prunedSpeechRateSpm: null,
    meanLengthOfRun: null,
    midClausePausesPerMin: null,
    ...overrides,
  }
}

export function makeSession(day: number, overrides: Partial<DailySessionLog> = {}): DailySessionLog {
  const dateIso = daysAfterStart(day).toISOString()
  return {
    id: dateIso,
    pairId: 'xx-yy',
    dateIso,
    mode: 'micro',
    completedBlocks: ['shadowing'],
    durationSec: 90,
    ...overrides,
  }
}

export function makeFoundation(
  id: string,
  status: FoundationStatus = 'mastered',
  pairId = 'xx-yy',
): FoundationLessonProgress {
  return {
    id,
    pairId,
    status,
    attempts: status === 'mastered' ? 1 : 0,
    bestAccuracy: status === 'mastered' ? 1 : null,
    updatedAtIso: START.toISOString(),
  }
}
