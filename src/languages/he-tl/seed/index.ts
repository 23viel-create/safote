import type { SeedPack } from '../../types'
import { explainWord } from '../explain'
import { heTlPack } from '../pack'
import { clipInfo } from './audioPaths'
import { seedFoundations } from './seedFoundations'
import { seedHvpt } from './seedHvpt'
import { createSeedUnits, seedCatalog } from './seedLexicon'
import { buildSeedPassages } from './seedPassages'
import { seedPatterns } from './seedPatterns'
import {
  buildSeedProbePassages,
  seedDiagnosticUnitIds,
  seedSemanticProbeItems,
  seedSpeakingChecksL1,
  seedSpellingCheckUnitIds,
} from './seedProbes'
import { knownLemmas } from './wordForms'

export const heTlSeed: SeedPack = {
  createUnits: createSeedUnits,
  catalog: seedCatalog,
  patterns: seedPatterns,
  foundations: seedFoundations,
  passages: buildSeedPassages(heTlPack),
  unclearInStories: ['ang', 'naman', 'lang', 'pa'],
  hvpt: seedHvpt,
  probePassages: buildSeedProbePassages(heTlPack),
  semanticProbeItems: seedSemanticProbeItems,
  diagnosticUnitIds: seedDiagnosticUnitIds,
  spellingCheckUnitIds: seedSpellingCheckUnitIds,
  speakingChecksL1: seedSpeakingChecksL1,
  // A starting learner is presumed to know no Tagalog at all.
  baselineLemmas: new Set(),
  knownLemmas,
  audioSource: 'edge-tts',
  clipInfo,
  explainWord,
}
