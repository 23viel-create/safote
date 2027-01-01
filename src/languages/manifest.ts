import type { TextDirection } from '../engine/types'

/**
 * What the app knows about a language before its pack is loaded: `meta.ts` in its folder. Always
 * in memory, so it holds no content and imports nothing but this type. `packContract.test.ts`
 * compares every number with the pack and the recordings, and `npm run check-pack` prints them.
 */
export interface LanguageInfo {
  readonly pairId: string
  /** Its place in the list of languages, from 1 to 21. Never changes, and no two share one. */
  readonly order: number
  readonly displayNameL1: string
  readonly targetDir: TextDirection
  /** Words, patterns and passages in tiers 1, 2 and 3. */
  readonly tierCounts: readonly [number, number, number]
  /** Size of all recordings. */
  readonly audioBytes: number
  /** Drawn by `<LanguageFlag>`: a country's flag, or an emblem where no single country fits. */
  readonly flagId: FlagId
  /** One or two letters that stand for the script on the letters tab, such as `Ng`. */
  readonly scriptGlyph: string
  /** Name of that tab, where the script has no letters as such; the same as the pack's `tabL1`. */
  readonly scriptTabLabel?: string
  /** Marks what is active and what was achieved. At least 4.5:1 on every surface of its theme. */
  readonly accentColor: { readonly light: string; readonly dark: string }
  /**
   * What the browser's speech recognition calls this language, such as `es-ES`. Left out where it
   * is not reliable: then speaking is compared with the recording, on the device alone.
   */
  readonly speechRecognitionLang?: string
}

/** One for each of the 21 planned languages, all drawn already. */
export const FLAG_IDS = [
  'gb', 'arabic', 'ru', 'fr', 'es', 'cn', 'jp', 'et', 'yiddish', 'il',
  'ph', 'ua', 'br', 'it', 'de', 'ro', 'gr', 'th', 'kr', 'in', 'er',
] as const

export type FlagId = (typeof FLAG_IDS)[number]

export const DEFAULT_PAIR_ID = 'he-en'

/** Every folder `he-xx` with a `meta.ts` is a language. There is no list to add it to. */
const found = import.meta.glob<LanguageInfo>('./he-*/meta.ts', { eager: true, import: 'meta' })

export const languages: readonly LanguageInfo[] = Object.values(found).sort((a, b) => a.order - b.order)

const byId = new Map(languages.map((info) => [info.pairId, info]))

export const hasLanguagePack = (pairId: string): boolean => byId.has(pairId)

/** `undefined` for a language that this version of the app does not have. */
export const languageInfo = (pairId: string): LanguageInfo | undefined => byId.get(pairId)
