import type { LanguagePack } from '../engine/types'
import { heEnPack } from './he-en/pack'

export const DEFAULT_PAIR_ID = 'he-en'

const packs: ReadonlyMap<string, LanguagePack> = new Map(
  [heEnPack].map((pack) => [pack.pairId, pack]),
)

export function getLanguagePack(pairId: string): LanguagePack {
  const pack = packs.get(pairId)
  if (!pack) throw new Error(`Unknown language pair: "${pairId}"`)
  return pack
}

export function listLanguagePacks(): LanguagePack[] {
  return [...packs.values()]
}
