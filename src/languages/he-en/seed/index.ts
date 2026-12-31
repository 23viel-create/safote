import type { SeedPack } from '../../types'
import { heEnPack } from '../pack'
import manifest from './audioManifest.json'
import { seedBaselineKnownLemmas } from './seedBaselineKnownLemmas'
import { seedCatalog } from './seedCatalog'
import { seedFoundations } from './seedFoundations'
import { seedHvpt } from './seedHvpt'
import { createSeedUnits } from './seedLexicon'
import { buildSeedPassages } from './seedPassages'
import { seedPatterns } from './seedPatterns'
import {
  buildSeedProbePassages,
  seedDiagnosticUnitIds,
  seedSemanticProbeItems,
  seedSpeakingChecksL1,
  seedSpellingCheckUnitIds,
} from './seedProbes'

export const heEnSeed: SeedPack = {
  createUnits: createSeedUnits,
  catalog: seedCatalog,
  patterns: seedPatterns,
  foundations: seedFoundations,
  passages: buildSeedPassages(heEnPack),
  hvpt: seedHvpt,
  probePassages: buildSeedProbePassages(heEnPack),
  semanticProbeItems: seedSemanticProbeItems,
  diagnosticUnitIds: seedDiagnosticUnitIds,
  spellingCheckUnitIds: seedSpellingCheckUnitIds,
  speakingChecksL1: seedSpeakingChecksL1,
  baselineLemmas: seedBaselineKnownLemmas,
  knownLemmas: seedBaselineKnownLemmas,
  audioSource: manifest.source === 'edge-tts' ? 'edge-tts' : 'placeholder',
}
