import { containsLemmaRun, toLemmas } from '../../../engine/lemmas'
import type { LanguagePack, ReadingPassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import { audioManifest, audioUrl } from './audioPaths'
import { lexiconSources } from './lexiconSources'
import { passageSources } from './passageSources'
import { phrasesOf } from './passageText'
import { markBeats } from './prosody'
import { headwordOf, knownLemmas, printed } from './wordForms'

export const passagePath = (id: string) => `passages/${id}`

export function buildSeedPassages(pack: LanguagePack): ReadingPassage[] {
  // An expression, as `אַ דאַנק`, is met word for word, and a noun also without its article.
  const units = lexiconSources.map(({ id, marked }) => ({
    id,
    words: toLemmas(headwordOf(marked) ?? printed(marked), pack),
  }))

  return passageSources.map((source) => {
    const phrases = phrasesOf(source.id)
    const timings = audioManifest.passageTimings[source.id]
    if (timings?.length !== phrases.length) {
      throw new Error(
        `Audio for "${source.id}" is out of date: run "npm run generate:audio -- --pack he-yi"`,
      )
    }
    const fullText = phrases.map(({ text }) => text).join(' ')
    return {
      id: source.id,
      pairId: pack.pairId,
      fromStage: source.fromStage,
      title: printed(source.title),
      unitCount: pack.tokenize(fullText).length,
      verifiedCoverage: verifyLexicalCoverage(fullText, knownLemmas, pack, 'fluency').coverageRatio,
      audioUrl: audioUrl(passagePath(source.id)),
      phrases: phrases.map((phrase, i) => {
        const lemmas = toLemmas(phrase.text, pack)
        return {
          ...phrase,
          prosodyMarkup: markBeats(phrase.text),
          startMs: timings[i]![0]!,
          endMs: timings[i]![1]!,
          unitIds: units
            .filter((unit) => containsLemmaRun(lemmas, unit.words))
            .map(({ id }) => id),
        }
      }),
      shadowingSentenceIndices: source.shadowingSentenceIndices,
      speakingPromptL1: source.speakingPromptL1,
      speakingCues: source.speakingCues.map(printed),
      comprehensionQuestions: source.comprehensionQuestions.map((question) => ({
        ...question,
        modelAnswer: printed(question.modelAnswer),
      })),
    }
  })
}
