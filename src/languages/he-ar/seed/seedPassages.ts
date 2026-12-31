import { containsLemmaRun, toLemmas } from '../../../engine/lemmas'
import type { LanguagePack, PhraseChunk, ReadingPassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import { storyChecksOf } from '../../storyChecks'
import { transliterate } from '../transliterate'
import { audioManifest, audioUrl } from './audioPaths'
import { lexiconSources } from './lexiconSources'
import {
  type DialogueSource,
  type PassageSource,
  dialogueSources,
  passageSources,
  phraseText,
} from './passageSources'
import { storyChecks } from './storyChecks'
import { knownLemmas } from './wordForms'

export const passagePath = (id: string) => `passages/${id}`

type SourcePhrase = Pick<PhraseChunk, 'prosodyMarkup' | 'glossL1' | 'speakerL1'> & {
  sayL1?: Readonly<Record<string, string>>
}

function build(
  source: DialogueSource | PassageSource,
  phrases: readonly SourcePhrase[],
  pack: LanguagePack,
): ReadingPassage {
  const timings = audioManifest.passageTimings[source.id]
  if (timings?.length !== phrases.length) {
    throw new Error(
      `Audio for "${source.id}" is out of date: run "npm run generate:audio -- --pack he-ar"`,
    )
  }
  const units = lexiconSources.map(({ id, text, isNumber }) => {
    const lemmas = toLemmas(text, pack)
    // A dual shares its lemma with the singular, but reading "day" is not reading "two days".
    const isExact = isNumber && lemmas.length === 1 && lemmas[0] !== text
    return { id, isExact, words: isExact ? [text] : lemmas }
  })
  const fullText = phrases.map(({ prosodyMarkup }) => phraseText(prosodyMarkup!)).join(' ')
  return {
    id: source.id,
    pairId: pack.pairId,
    fromStage: source.fromStage,
    title: source.title,
    unitCount: pack.tokenize(fullText).length,
    verifiedCoverage: verifyLexicalCoverage(fullText, knownLemmas, pack, 'fluency').coverageRatio,
    audioUrl: audioUrl(passagePath(source.id)),
    phrases: phrases.map(({ sayL1, ...phrase }, i) => {
      const text = phraseText(phrase.prosodyMarkup!)
      const lemmas = toLemmas(text, pack)
      const words = pack.tokenize(text)
      return {
        ...phrase,
        text,
        transliterationL1: transliterate(text, sayL1) ?? undefined,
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
    comprehensionQuestions: [],
  }
}

export const buildSeedPassages = (pack: LanguagePack): ReadingPassage[] => [
  ...dialogueSources.map((source) => ({
    ...build(
      source,
      source.turns.map(([speaker, prosodyMarkup, glossL1, sayL1]) => ({
        speakerL1: source.speakersL1[speaker],
        prosodyMarkup,
        glossL1,
        sayL1,
      })),
      pack,
    ),
    kind: 'dialogue' as const,
  })),
  ...passageSources.map((source) => ({
    ...build(
      source,
      source.phrases.map(([prosodyMarkup, glossL1]) => ({ prosodyMarkup, glossL1 })),
      pack,
    ),
    comprehensionQuestions: storyChecksOf(storyChecks, source.id),
  })),
]
