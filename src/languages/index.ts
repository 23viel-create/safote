import type { LanguagePack } from '../engine/types'
import type { SeedPack } from './types'

export { DEFAULT_PAIR_ID, type FlagId, type LanguageInfo, hasLanguagePack, languageInfo, languages } from './manifest'

/** The rules of a language together with its content. */
export interface LoadedLanguage {
  readonly pack: LanguagePack
  readonly seed: SeedPack
}

/**
 * One file of the build for each language, so that only the active one is read into memory.
 * All of them are part of the app shell that is saved for use offline.
 */
const loaders: Readonly<Record<string, () => Promise<{ language: LoadedLanguage }>>> = {
  'he-en': () => import('./he-en'),
  'he-ar': () => import('./he-ar'),
  'he-ru': () => import('./he-ru'),
  'he-fr': () => import('./he-fr'),
  'he-es': () => import('./he-es'),
  'he-zh': () => import('./he-zh'),
  'he-ja': () => import('./he-ja'),
  'he-am': () => import('./he-am'),
  'he-yi': () => import('./he-yi'),
  'he-he': () => import('./he-he'),
}

const loaded = new Map<string, Promise<LoadedLanguage>>()

/** Loads a language, once. Rejects when it is unknown or its file cannot be read. */
export function loadPack(pairId: string): Promise<LoadedLanguage> {
  const known = loaded.get(pairId)
  if (known) return known
  const load = loaders[pairId]
  if (!load) return Promise.reject(new Error(`Unknown language pair: "${pairId}"`))
  const promise = load().then(({ language }) => language)
  loaded.set(pairId, promise)
  // A file that could not be read may be there the next time.
  promise.catch(() => loaded.delete(pairId))
  return promise
}

export type * from './types'
