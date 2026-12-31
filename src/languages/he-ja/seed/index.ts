import type { SeedPack } from '../../types'
import { explainWord } from '../explain'
import { heJaPack } from '../pack'
import { tokensOf } from '../segmenter'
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
import { knownWords } from './wordTable'

export const heJaSeed: SeedPack = {
  createUnits: createSeedUnits,
  catalog: seedCatalog,
  patterns: seedPatterns,
  foundations: seedFoundations,
  passages: buildSeedPassages(heJaPack),
  unclearInStories: ['miru', 'iru'],
  hvpt: seedHvpt,
  probePassages: buildSeedProbePassages(heJaPack),
  semanticProbeItems: seedSemanticProbeItems,
  diagnosticUnitIds: seedDiagnosticUnitIds,
  spellingCheckUnitIds: seedSpellingCheckUnitIds,
  speakingChecksL1: seedSpeakingChecksL1,
  // A starting learner is presumed to know no Japanese at all.
  baselineLemmas: new Set(),
  knownLemmas: knownWords,
  audioSource: 'edge-tts',
  clipInfo,
  tokenizeText: tokensOf,
  explainWord,
}
