import type { SeedPack } from '../../types'
import { explainWord } from '../explain'
import { heYiPack } from '../pack'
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
import { tokensOf } from './tokens'
import { knownLemmas } from './wordForms'

export const heYiSeed: SeedPack = {
  createUnits: createSeedUnits,
  catalog: seedCatalog,
  patterns: seedPatterns,
  foundations: seedFoundations,
  passages: buildSeedPassages(heYiPack),
  unclearInStories: ['lebn'],
  hvpt: seedHvpt,
  probePassages: buildSeedProbePassages(heYiPack),
  semanticProbeItems: seedSemanticProbeItems,
  diagnosticUnitIds: seedDiagnosticUnitIds,
  spellingCheckUnitIds: seedSpellingCheckUnitIds,
  speakingChecksL1: seedSpeakingChecksL1,
  // A starting learner is presumed to know no Yiddish at all, not even the words from Hebrew.
  baselineLemmas: new Set(),
  knownLemmas,
  audioSource: 'edge-tts',
  clipInfo,
  explainWord,
  tokenizeText: tokensOf,
}
