import type { SeedPack } from '../../types'
import { explainWord } from '../explain'
import { heKoPack } from '../pack'
import { slugOf } from '../sounds'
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
import { knownLemmas } from './wordTable'

export const heKoSeed: SeedPack = {
  createUnits: createSeedUnits,
  catalog: seedCatalog,
  patterns: seedPatterns,
  foundations: seedFoundations,
  passages: buildSeedPassages(heKoPack),
  // 네 is also "four", and 크게 웃다 is to laugh aloud.
  unclearInStories: [slugOf('네'), slugOf('크다')],
  hvpt: seedHvpt,
  probePassages: buildSeedProbePassages(heKoPack),
  semanticProbeItems: seedSemanticProbeItems,
  diagnosticUnitIds: seedDiagnosticUnitIds,
  spellingCheckUnitIds: seedSpellingCheckUnitIds,
  speakingChecksL1: seedSpeakingChecksL1,
  // A starting learner is presumed to know no Korean at all.
  baselineLemmas: new Set(),
  knownLemmas: knownLemmas,
  audioSource: 'edge-tts',
  clipInfo,
  explainWord,
}
