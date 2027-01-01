import { containsLemmaRun, toLemmas } from '../../../engine/lemmas'
import type { LanguagePack, ReadingPassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import { storyChecksOf } from '../../storyChecks'
import { heardAs } from '../sounds'
import { audioManifest, audioUrl } from './audioPaths'
import { lexiconSources, plainText } from './lexiconSources'
import { passageSources } from './passageSources'
import { markBeats } from './prosody'
import { storyChecks } from './storyChecks'
import { knownLemmas, normalizeUkrainian } from './wordForms'

export const passagePath = (id: string) => `passages/${id}`

export function buildSeedPassages(pack: LanguagePack): ReadingPassage[] {
  const surface = (text: string) => pack.tokenize(text).map(normalizeUkrainian)
  // A unit about an ending, as `на робо́ті`, is met only in exactly that form.
  const units = lexiconSources.map((entry) => {
    const text = plainText(entry)
    const isExact = text.includes(' ')
    return { id: entry.id, isExact, words: isExact ? surface(text) : toLemmas(text, pack) }
  })

  return passageSources.map(({ phrases, ...source }) => {
    const timings = audioManifest.passageTimings[source.id]
    if (timings?.length !== phrases.length) {
      throw new Error(
        `Audio for "${source.id}" is out of date: run "npm run generate:audio -- --pack he-uk"`,
      )
    }
    const fullText = phrases.map(([text]) => text).join(' ')
    return {
      id: source.id,
      pairId: pack.pairId,
      fromStage: source.fromStage,
      title: source.title,
      unitCount: pack.tokenize(fullText).length,
      verifiedCoverage: verifyLexicalCoverage(fullText, knownLemmas, pack, 'fluency').coverageRatio,
      audioUrl: audioUrl(passagePath(source.id)),
      phrases: phrases.map(([text, glossL1], i) => {
        const lemmas = toLemmas(text, pack)
        const words = surface(text)
        return {
          text,
          prosodyMarkup: markBeats(text),
          glossL1,
          heard: heardAs(text),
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
