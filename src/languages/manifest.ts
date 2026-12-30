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
  /** Drawn by `<LanguageFlag>`: a country's flag, or an emblem where no single country fits. */
  readonly flagId: FlagId
  /** The letter that stands for the script on the letters tab. */
  readonly scriptGlyph: string
  /** Name of that tab, where the script has no letters as such; the same as the pack's `tabL1`. */
  readonly scriptTabLabel?: string
  /** Marks what is active and what was achieved. At least 4.5:1 on every surface of its theme. */
  readonly accentColor: { readonly light: string; readonly dark: string }
}

export type FlagId = 'gb' | 'arabic' | 'ru' | 'fr' | 'es' | 'cn' | 'jp' | 'et' | 'yiddish' | 'il'

export const DEFAULT_PAIR_ID = 'he-en'

export const languages: readonly LanguageInfo[] = [
  {
    pairId: 'he-en',
    displayNameL1: 'אנגלית',
    targetDir: 'ltr',
    tierCounts: [125, 73, 61],
    audioBytes: 13_813_200,
    flagId: 'gb',
    scriptGlyph: 'A',
    accentColor: { light: '#2d5a94', dark: '#9dbdea' },
  },
  {
    pairId: 'he-ar',
    displayNameL1: 'ערבית מדוברת',
    targetDir: 'rtl',
    tierCounts: [126, 96, 43],
    audioBytes: 11_177_568,
    flagId: 'arabic',
    scriptGlyph: 'ع',
    accentColor: { light: '#1f6b4a', dark: '#86c9a5' },
  },
  {
    pairId: 'he-ru',
    displayNameL1: 'רוסית',
    targetDir: 'ltr',
    tierCounts: [105, 90, 59],
    audioBytes: 12_681_792,
    flagId: 'ru',
    scriptGlyph: 'Я',
    accentColor: { light: '#46549c', dark: '#b0b9f0' },
  },
  {
    pairId: 'he-fr',
    displayNameL1: 'צרפתית',
    targetDir: 'ltr',
    tierCounts: [116, 82, 57],
    audioBytes: 13_094_208,
    flagId: 'fr',
    scriptGlyph: 'É',
    accentColor: { light: '#6a4a96', dark: '#cbb0ec' },
  },
  {
    pairId: 'he-es',
    displayNameL1: 'ספרדית',
    targetDir: 'ltr',
    tierCounts: [120, 86, 60],
    audioBytes: 13_922_640,
    flagId: 'es',
    scriptGlyph: 'Ñ',
    accentColor: { light: '#8a4b0e', dark: '#eab277' },
  },
  {
    pairId: 'he-zh',
    displayNameL1: 'סינית מנדרינית',
    targetDir: 'ltr',
    tierCounts: [138, 93, 56],
    audioBytes: 11_532_384,
    flagId: 'cn',
    scriptGlyph: '汉',
    scriptTabLabel: 'סימנים',
    accentColor: { light: '#a23030', dark: '#f0a49c' },
  },
  {
    pairId: 'he-ja',
    displayNameL1: 'יפנית',
    targetDir: 'ltr',
    tierCounts: [155, 84, 46],
    audioBytes: 12_076_992,
    flagId: 'jp',
    scriptGlyph: 'あ',
    scriptTabLabel: 'סימנים',
    accentColor: { light: '#9b3360', dark: '#f0a5c2' },
  },
  {
    pairId: 'he-am',
    displayNameL1: 'אמהרית',
    targetDir: 'ltr',
    tierCounts: [128, 119, 60],
    audioBytes: 12_949_056,
    flagId: 'et',
    scriptGlyph: 'ሀ',
    scriptTabLabel: 'פידל',
    accentColor: { light: '#5b6312', dark: '#c9d07c' },
  },
  {
    pairId: 'he-yi',
    displayNameL1: 'יידיש',
    targetDir: 'rtl',
    tierCounts: [134, 99, 54],
    audioBytes: 13_210_272,
    flagId: 'yiddish',
    scriptGlyph: 'ײַ',
    scriptTabLabel: 'חיווט',
    accentColor: { light: '#4b46a0', dark: '#b9b4f2' },
  },
  {
    pairId: 'he-he',
    displayNameL1: 'עברית תקינה',
    targetDir: 'rtl',
    tierCounts: [97, 96, 86],
    audioBytes: 16_205_328,
    flagId: 'il',
    scriptGlyph: 'א',
    scriptTabLabel: 'כתיב והגייה',
    accentColor: { light: '#0f6674', dark: '#8fd0dc' },
  },
]

const byId = new Map(languages.map((info) => [info.pairId, info]))

export const hasLanguagePack = (pairId: string): boolean => byId.has(pairId)

/** `undefined` for a language that this version of the app does not have. */
export const languageInfo = (pairId: string): LanguageInfo | undefined => byId.get(pairId)
