import type { TextDirection } from '../engine/types'

/**
 * What the app knows about a language before its pack is loaded. Always in memory, so it holds
 * no content. `manifest.test.ts` compares every number with the pack and the recordings.
 */
export interface LanguageInfo {
  readonly pairId: string
  readonly displayNameL1: string
  readonly targetDir: TextDirection
  /** Words, patterns and passages in tiers 1, 2 and 3. */
  readonly tierCounts: readonly [number, number, number]
  /** Size of all recordings. */
  readonly audioBytes: number
}

export const DEFAULT_PAIR_ID = 'he-en'

export const languages: readonly LanguageInfo[] = [
  { pairId: 'he-en', displayNameL1: 'אנגלית', targetDir: 'ltr', tierCounts: [117, 68, 61], audioBytes: 13_221_216 },
  { pairId: 'he-ar', displayNameL1: 'ערבית מדוברת', targetDir: 'rtl', tierCounts: [107, 78, 43], audioBytes: 10_527_120 },
  { pairId: 'he-ru', displayNameL1: 'רוסית', targetDir: 'ltr', tierCounts: [87, 80, 59], audioBytes: 12_088_224 },
  { pairId: 'he-fr', displayNameL1: 'צרפתית', targetDir: 'ltr', tierCounts: [105, 76, 57], audioBytes: 12_540_960 },
  { pairId: 'he-es', displayNameL1: 'ספרדית', targetDir: 'ltr', tierCounts: [120, 86, 60], audioBytes: 13_922_640 },
]

const byId = new Map(languages.map((info) => [info.pairId, info]))

export const hasLanguagePack = (pairId: string): boolean => byId.has(pairId)

/** `undefined` for a language that this version of the app does not have. */
export const languageInfo = (pairId: string): LanguageInfo | undefined => byId.get(pairId)
