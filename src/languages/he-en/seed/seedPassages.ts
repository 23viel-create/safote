import { containsLemmaRun, toLemmas } from '../../../engine/lemmas'
import type { LanguagePack, ReadingPassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import { storyChecksOf } from '../../storyChecks'
import manifest from './audioManifest.json'
import { audioUrl } from './audioPaths'
import { type PassageSource, passageSources, phraseText } from './passageSources'
import { seedBaselineKnownLemmas } from './seedBaselineKnownLemmas'
import { seedUnits } from './seedLexicon'
import { storyChecks } from './storyChecks'

/** Phrase `[startMs, endMs]` per passage, measured from the generated audio. */
const timings = manifest.passageTimings as unknown as Record<string, [number, number][]>

function buildPassage(source: PassageSource, pack: LanguagePack): ReadingPassage {
  const phraseTimings = timings[source.id]
  if (phraseTimings?.length !== source.phrases.length) {
    throw new Error(`Audio for "${source.id}" is out of date: run "npm run generate:audio"`)
  }
  const units = seedUnits.map(({ id, text }) => ({ id, lemmas: toLemmas(text, pack) }))
  const texts = source.phrases.map(phraseText)
  const fullText = texts.join(' ')

  return {
    id: source.id,
    pairId: pack.pairId,
    ...(source.fromStage !== undefined && { fromStage: source.fromStage }),
    title: source.title,
    unitCount: pack.tokenize(fullText).length,
    verifiedCoverage: verifyLexicalCoverage(fullText, seedBaselineKnownLemmas, pack, 'fluency')
      .coverageRatio,
    audioUrl: audioUrl(`passages/${source.id}`),
    phrases: source.phrases.map(([prosodyMarkup, glossL1], i) => {
      const phraseLemmas = toLemmas(texts[i]!, pack)
      const [startMs, endMs] = phraseTimings[i]!
      return {
        text: texts[i]!,
        glossL1,
        prosodyMarkup,
        startMs,
        endMs,
        unitIds: units
          .filter(({ lemmas }) => containsLemmaRun(phraseLemmas, lemmas))
          .map(({ id }) => id),
      }
    }),
    shadowingSentenceIndices: source.shadowingSentenceIndices,
    speakingPromptL1: source.speakingPromptL1,
    speakingCues: source.speakingCues,
    comprehensionQuestions: storyChecksOf(storyChecks, source.id),
  }
}

export const buildSeedPassages = (pack: LanguagePack) =>
  passageSources.map((source) => buildPassage(source, pack))
