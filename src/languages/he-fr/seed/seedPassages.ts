import { containsLemmaRun, toLemmas } from '../../../engine/lemmas'
import type { LanguagePack, ReadingPassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import { storyChecksOf } from '../../storyChecks'
import { audioManifest, audioUrl } from './audioPaths'
import { lexiconSources } from './lexiconSources'
import { passageSources } from './passageSources'
import { phrasesOf } from './passageText'
import { markBeats } from './prosody'
import { keepSigns } from './silent'
import { storyChecks } from './storyChecks'
import { knownLemmas, normalizeFrench, withoutArticle } from './wordForms'

export const passagePath = (id: string) => `passages/${id}`

export function buildSeedPassages(pack: LanguagePack): ReadingPassage[] {
  const surface = (text: string) => pack.tokenize(text).map(normalizeFrench)
  // An expression, as `il y a` or `c'est-à-dire`, is met only in exactly that form.
  const units = lexiconSources.map(({ id, text }) => {
    const isExact = /[ -]/.test(withoutArticle(text))
    return {
      id,
      isExact,
      words: isExact ? surface(text) : toLemmas(withoutArticle(text), pack),
    }
  })

  return passageSources.map((source) => {
    const phrases = phrasesOf(source.id)
    const timings = audioManifest.passageTimings[source.id]
    if (timings?.length !== phrases.length) {
      throw new Error(
        `Audio for "${source.id}" is out of date: run "npm run generate:audio -- --pack he-fr"`,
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
          text: keepSigns(phrase.text),
          prosodyMarkup: keepSigns(markBeats(phrase.text)),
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
