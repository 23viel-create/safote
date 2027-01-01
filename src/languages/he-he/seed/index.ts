import type { SeedPack } from '../../types'
import { heHePack } from '../pack'
import { clipInfo } from './audioPaths'
import { knownLemmas } from './familiarWords'
import { elevatedUnitIds } from './lexiconSources'
import { seedFoundations } from './seedFoundations'
import { seedHvpt } from './seedHvpt'
import { createSeedUnits, seedCatalog } from './seedLexicon'
import { buildSeedPassages } from './seedPassages'
import { seedPatterns } from './seedPatterns'
import { seedPrecisionChecks } from './seedPrecision'
import {
  buildSeedProbePassages,
  seedDiagnosticUnitIds,
  seedSemanticProbeItems,
  seedSpeakingChecksL1,
  seedSpellingCheckUnitIds,
} from './seedProbes'

export const heHeSeed: SeedPack = {
  createUnits: createSeedUnits,
  catalog: seedCatalog,
  patterns: seedPatterns,
  foundations: seedFoundations,
  passages: buildSeedPassages(heHePack),
  huntedInStories: elevatedUnitIds,
  hvpt: seedHvpt,
  probePassages: buildSeedProbePassages(heHePack),
  semanticProbeItems: seedSemanticProbeItems,
  diagnosticUnitIds: seedDiagnosticUnitIds,
  spellingCheckUnitIds: seedSpellingCheckUnitIds,
  precisionChecks: seedPrecisionChecks,
  speakingChecksL1: seedSpeakingChecksL1,
  // Every learner here is a native speaker, who knows the everyday words from the start.
  baselineLemmas: knownLemmas,
  knownLemmas,
  audioSource: 'edge-tts',
  clipInfo,
}
