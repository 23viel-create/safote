import type { LanguagePack } from '../engine/types'
import { heArPack } from './he-ar/pack'
import { heArSeed } from './he-ar/seed'
import { heEnPack } from './he-en/pack'
import { heEnSeed } from './he-en/seed'
import { heRuPack } from './he-ru/pack'
import { heRuSeed } from './he-ru/seed'
import type { SeedPack } from './types'

export const DEFAULT_PAIR_ID = 'he-en'

interface PairEntry {
  pack: LanguagePack
  seed: SeedPack
}

const pairs: ReadonlyMap<string, PairEntry> = new Map(
  [
    { pack: heEnPack, seed: heEnSeed },
    { pack: heArPack, seed: heArSeed },
    { pack: heRuPack, seed: heRuSeed },
  ].map((entry) => [entry.pack.pairId, entry]),
)

function getPair(pairId: string): PairEntry {
  const entry = pairs.get(pairId)
  if (!entry) throw new Error(`Unknown language pair: "${pairId}"`)
  return entry
}

export const hasLanguagePack = (pairId: string): boolean => pairs.has(pairId)

export const getLanguagePack = (pairId: string): LanguagePack => getPair(pairId).pack

export const getSeedPack = (pairId: string): SeedPack => getPair(pairId).seed

export function listLanguagePacks(): LanguagePack[] {
  return [...pairs.values()].map(({ pack }) => pack)
}

export type * from './types'
