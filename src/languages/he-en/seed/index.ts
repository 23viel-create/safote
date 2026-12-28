import type { SeedPack } from '../../types'
import { heEnPack } from '../pack'
import manifest from './audioManifest.json'
import { seedCatalog } from './seedCatalog'
import { seedHvpt } from './seedHvpt'
import { createSeedUnits } from './seedLexicon'
import { buildSeedPassages } from './seedPassages'

export const heEnSeed: SeedPack = {
  createUnits: createSeedUnits,
  catalog: seedCatalog,
  passages: buildSeedPassages(heEnPack),
  hvpt: seedHvpt,
  audioSource: manifest.source === 'edge-tts' ? 'edge-tts' : 'placeholder',
}
