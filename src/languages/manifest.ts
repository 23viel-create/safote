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
  { pairId: 'he-en', displayNameL1: 'אנגלית', targetDir: 'ltr', tierCounts: [125, 73, 61], audioBytes: 13_813_200 },
  { pairId: 'he-ar', displayNameL1: 'ערבית מדוברת', targetDir: 'rtl', tierCounts: [126, 96, 43], audioBytes: 11_177_568 },
  { pairId: 'he-ru', displayNameL1: 'רוסית', targetDir: 'ltr', tierCounts: [105, 90, 59], audioBytes: 12_681_792 },
  { pairId: 'he-fr', displayNameL1: 'צרפתית', targetDir: 'ltr', tierCounts: [116, 82, 57], audioBytes: 13_094_208 },
  { pairId: 'he-es', displayNameL1: 'ספרדית', targetDir: 'ltr', tierCounts: [120, 86, 60], audioBytes: 13_922_640 },
  { pairId: 'he-zh', displayNameL1: 'סינית מנדרינית', targetDir: 'ltr', tierCounts: [138, 93, 56], audioBytes: 11_532_384 },
  { pairId: 'he-ja', displayNameL1: 'יפנית', targetDir: 'ltr', tierCounts: [155, 84, 46], audioBytes: 12_076_992 },
  { pairId: 'he-am', displayNameL1: 'אמהרית', targetDir: 'ltr', tierCounts: [128, 119, 60], audioBytes: 12_949_056 },
  { pairId: 'he-yi', displayNameL1: 'יידיש', targetDir: 'rtl', tierCounts: [134, 99, 54], audioBytes: 13_210_272 },
]

const byId = new Map(languages.map((info) => [info.pairId, info]))

export const hasLanguagePack = (pairId: string): boolean => byId.has(pairId)

/** `undefined` for a language that this version of the app does not have. */
export const languageInfo = (pairId: string): LanguageInfo | undefined => byId.get(pairId)
