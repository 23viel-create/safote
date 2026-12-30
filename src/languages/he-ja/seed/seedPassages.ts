import { countCharacters } from '../../../engine/cjkReading'
import type { LanguagePack, ReadingPassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import { audioManifest, audioUrl } from './audioPaths'
import { print } from './japaneseText'
import { passageSources } from './passageSources'
import { phrasesOf } from './passageText'
import { markBeats } from './prosody'
import { knownWords } from './wordTable'

export const passagePath = (id: string) => `passages/${id}`

export const buildSeedPassages = (pack: LanguagePack): ReadingPassage[] =>
  passageSources.map((source) => {
    const phrases = phrasesOf(source.id)
    const timings = audioManifest.passageTimings[source.id]
    if (timings?.length !== phrases.length) {
      throw new Error(
        `Audio for "${source.id}" is out of date: run "npm run generate:audio -- --pack he-ja"`,
      )
    }
    const fullText = phrases.map(({ text }) => text).join('')
    return {
      id: source.id,
      pairId: pack.pairId,
      fromStage: source.fromStage,
      title: print(source.title),
      unitCount: countCharacters(fullText),
      verifiedCoverage: verifyLexicalCoverage(fullText, knownWords, pack, 'fluency').coverageRatio,
      audioUrl: audioUrl(passagePath(source.id)),
      phrases: phrases.map(({ tokens, ...phrase }, i) => {
        return {
          ...phrase,
          tokens,
          prosodyMarkup: markBeats(phrase.text),
          startMs: timings[i]![0]!,
          endMs: timings[i]![1]!,
          unitIds: [...new Set(tokens.flatMap(({ unitId }) => unitId ?? []))],
        }
      }),
      shadowingSentenceIndices: source.shadowingSentenceIndices,
      speakingPromptL1: source.speakingPromptL1,
      speakingCues: source.speakingCues.map(print),
      comprehensionQuestions: source.comprehensionQuestions.map((question) => ({
        ...question,
        expectedConcepts: question.expectedConcepts.map((concepts) => concepts.map(print)),
        modelAnswer: print(question.modelAnswer),
      })),
    }
  })
