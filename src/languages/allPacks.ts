import type { LanguagePack } from '../engine/types'
import { type LoadedLanguage, languages, loadPack } from './index'
import type { SeedPack } from './types'

/**
 * Every language at once, for tests and build scripts only. Imported by the app, it would load
 * all of them on start (`manifest.test.ts` makes sure that it is not).
 */
const pairs: ReadonlyMap<string, LoadedLanguage> = new Map(
  await Promise.all(
    languages.map(async ({ pairId }) => [pairId, await loadPack(pairId)] as const),
  ),
)

function getPair(pairId: string): LoadedLanguage {
  const entry = pairs.get(pairId)
  if (!entry) throw new Error(`Unknown language pair: "${pairId}"`)
  return entry
}

export const getLanguagePack = (pairId: string): LanguagePack => getPair(pairId).pack

export const getSeedPack = (pairId: string): SeedPack => getPair(pairId).seed

export const listLanguagePacks = (): LanguagePack[] => [...pairs.values()].map(({ pack }) => pack)
