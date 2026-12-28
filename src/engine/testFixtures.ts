import { createFsrsState } from './fsrs'
import type { LanguagePack, LexicalUnit } from './types'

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
