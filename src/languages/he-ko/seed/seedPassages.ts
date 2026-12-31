import { countCharacters } from '../../../engine/cjkReading'
import type { LanguagePack, ReadingPassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import { storyChecksOf } from '../../storyChecks'
import { audioManifest, audioUrl } from './audioPaths'
import { passageSources } from './passageSources'
import { phrasesOf } from './passageText'
import { markBeats } from './prosody'
import { storyChecks } from './storyChecks'
import { unitIdsIn } from '../words'
import { knownLemmas } from './wordTable'

export const passagePath = (id: string) => `passages/${id}`

export const buildSeedPassages = (pack: LanguagePack): ReadingPassage[] =>
  passageSources.map((source) => {
    const phrases = phrasesOf(source.id)
    const timings = audioManifest.passageTimings[source.id]
    if (timings?.length !== phrases.length) {
      throw new Error(
        `Audio for "${source.id}" is out of date: run "npm run generate:audio -- --pack he-ko"`,
      )
    }
    const fullText = phrases.map(({ text }) => text).join(' ')
    return {
      id: source.id,
      pairId: pack.pairId,
      fromStage: source.fromStage,
      title: source.title,
      unitCount: countCharacters(fullText),
      verifiedCoverage: verifyLexicalCoverage(fullText, knownLemmas, pack, 'fluency').coverageRatio,
      audioUrl: audioUrl(passagePath(source.id)),
      phrases: phrases.map(({ source: marked, ...phrase }, i) => ({
        ...phrase,
        prosodyMarkup: markBeats(marked),
        startMs: timings[i]![0]!,
        endMs: timings[i]![1]!,
        unitIds: unitIdsIn(phrase.text),
      })),
      shadowingSentenceIndices: source.shadowingSentenceIndices,
      speakingPromptL1: source.speakingPromptL1,
      speakingCues: source.speakingCues,
      comprehensionQuestions: storyChecksOf(storyChecks, source.id),
    }
  })
