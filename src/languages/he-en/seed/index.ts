import type { SeedPack } from '../../types'
import { heEnPack } from '../pack'
import manifest from './audioManifest.json'
import { seedBaselineKnownLemmas } from './seedBaselineKnownLemmas'
import { seedCatalog } from './seedCatalog'
import { seedHvpt } from './seedHvpt'
import { createSeedUnits } from './seedLexicon'
import { buildSeedPassages } from './seedPassages'
import { seedPatterns } from './seedPatterns'
import {
  buildSeedProbePassages,
  seedDiagnosticUnitIds,
  seedSemanticProbeItems,
} from './seedProbes'

export const heEnSeed: SeedPack = {
  createUnits: createSeedUnits,
  catalog: seedCatalog,
  patterns: seedPatterns,
  passages: buildSeedPassages(heEnPack),
  hvpt: seedHvpt,
  probePassages: buildSeedProbePassages(heEnPack),
  semanticProbeItems: seedSemanticProbeItems,
  diagnosticUnitIds: seedDiagnosticUnitIds,
  baselineLemmas: seedBaselineKnownLemmas,
  audioSource: manifest.source === 'edge-tts' ? 'edge-tts' : 'placeholder',
}
