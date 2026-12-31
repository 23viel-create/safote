import { containsLemmaRun, toLemmas } from '../../../engine/lemmas'
import type { LanguagePack, ReadingPassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import { normalize } from '../tuldik'
import { storyChecksOf } from '../../storyChecks'
import { audioManifest, audioUrl } from './audioPaths'
import { lexiconSources } from './lexiconSources'
import { passageSources } from './passageSources'
import { phrasesOf } from './passageText'
import { markBeats } from './prosody'
import { storyChecks } from './storyChecks'
import { knownLemmas } from './wordForms'

export const passagePath = (id: string) => `passages/${id}`

export function buildSeedPassages(pack: LanguagePack): ReadingPassage[] {
  const surface = (text: string) => pack.tokenize(text).map(normalize)
  // An expression, as `magandang umaga`, is met only in exactly that form.
  const units = lexiconSources.map(({ id, text }) => {
    const isExact = text.includes(' ')
    return {
      id,
      isExact,
      words: isExact ? surface(text) : toLemmas(text, pack),
    }
  })

  return passageSources.map((source) => {
    const phrases = phrasesOf(source.id)
    const timings = audioManifest.passageTimings[source.id]
    if (timings?.length !== phrases.length) {
      throw new Error(
        `Audio for "${source.id}" is out of date: run "npm run generate:audio -- --pack he-tl"`,
      )
    }
    const fullText = phrases.map(({ text }) => text).join(' ')
    return {
      id: source.id,
      pairId: pack.pairId,
      fromStage: source.fromStage,
      title: source.title,
      unitCount: pack.tokenize(fullText).length,
      verifiedCoverage: verifyLexicalCoverage(fullText, knownLemmas, pack, 'fluency').coverageRatio,
      audioUrl: audioUrl(passagePath(source.id)),
      phrases: phrases.map((phrase, i) => {
        const lemmas = toLemmas(phrase.text, pack)
        const words = surface(phrase.text)
        return {
          ...phrase,
          prosodyMarkup: markBeats(phrase.heard.spoken),
          startMs: timings[i]![0]!,
          endMs: timings[i]![1]!,
          unitIds: units
            .filter((unit) => containsLemmaRun(unit.isExact ? words : lemmas, unit.words))
            .map(({ id }) => id),
        }
      }),
      shadowingSentenceIndices: source.shadowingSentenceIndices,
      speakingPromptL1: source.speakingPromptL1,
      speakingCues: source.speakingCues,
      comprehensionQuestions: storyChecksOf(storyChecks, source.id),
    }
  })
}
