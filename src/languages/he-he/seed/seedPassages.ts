import { containsLemmaRun, toLemmas } from '../../../engine/lemmas'
import type { LanguagePack, ReadingPassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import { storyChecksOf } from '../../storyChecks'
import { normalizeHebrew } from '../lemmatizer'
import { plain } from '../niqqud'
import { audioManifest, audioUrl } from './audioPaths'
import { knownLemmas } from './familiarWords'
import { lexiconSources } from './lexiconSources'
import { passageSources } from './passageSources'
import { phrasesOf } from './passageText'
import { storyChecks } from './storyChecks'

export const passagePath = (id: string) => `passages/${id}`

export function buildSeedPassages(pack: LanguagePack): ReadingPassage[] {
  const surface = (text: string) => pack.tokenize(text).map(normalizeHebrew)
  // A chunk is met only in exactly its form: `שלושה ימים`, and not three of something else.
  const units = lexiconSources.map(({ id, spoken, trap }) => ({
    id,
    // A high word is the same word after a small one: `באמתלה`.
    isLemma: trap === 'elevated',
    words: trap === 'elevated' ? toLemmas(plain(spoken), pack) : surface(plain(spoken)),
  }))

  return passageSources.map((source) => {
    const phrases = phrasesOf(source.id)
    const timings = audioManifest.passageTimings[source.id]
    if (timings?.length !== phrases.length) {
      throw new Error(
        `Audio for "${source.id}" is out of date: run "npm run generate:audio -- --pack he-he"`,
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
        const words = surface(phrase.text)
        const lemmas = toLemmas(phrase.text, pack)
        return {
          ...phrase,
          // A native speaker needs no marks for the stress.
          prosodyMarkup: phrase.text,
          startMs: timings[i]![0]!,
          endMs: timings[i]![1]!,
          unitIds: units.filter((unit) => containsLemmaRun(unit.isLemma ? lemmas : words, unit.words)).map(({ id }) => id),
        }
      }),
      shadowingSentenceIndices: source.shadowingSentenceIndices,
      speakingPromptL1: source.speakingPromptL1,
      speakingCues: source.speakingCues,
      comprehensionQuestions: storyChecksOf(storyChecks, source.id),
    }
  })
}
