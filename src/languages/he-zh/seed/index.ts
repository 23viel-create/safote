import type { SeedPack } from '../../types'
import { explainWord } from '../explain'
import { heZhPack } from '../pack'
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

export const heZhSeed: SeedPack = {
  createUnits: createSeedUnits,
  catalog: seedCatalog,
  patterns: seedPatterns,
  foundations: seedFoundations,
  passages: buildSeedPassages(heZhPack),
  hvpt: seedHvpt,
  probePassages: buildSeedProbePassages(heZhPack),
  semanticProbeItems: seedSemanticProbeItems,
  diagnosticUnitIds: seedDiagnosticUnitIds,
  spellingCheckUnitIds: seedSpellingCheckUnitIds,
  speakingChecksL1: seedSpeakingChecksL1,
  // A starting learner is presumed to know no Chinese at all.
  baselineLemmas: new Set(),
  knownLemmas: knownWords,
  audioSource: 'edge-tts',
  clipInfo,
  tokenizeText: tokensOf,
  explainWord,
}
