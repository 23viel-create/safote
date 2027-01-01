import { countReadingUnits, wordSeparator } from '../../engine/cjkReading'
import { chunkMarkedSentences, chunkPhrases, chunkUnspacedPhrases } from '../../engine/reading'
import type { CustomPassage, LanguagePack, ReadingPassage } from '../../engine/types'

/** Only the proportions matter: the pacer rescales them to the chosen speed. */
const MS_PER_UNIT = 350

/** A generated text in the form the silent-reading pass expects. It has no audio or glosses. */
export function toReadingPassage(
  { id, topic, text, verifiedCoverage }: CustomPassage,
  pack: LanguagePack,
): ReadingPassage {
  let endMs = 0
  const tokenize = (part: string) => pack.tokenize(part)
  const chunks =
    pack.sentenceRules?.boundaries === 'marked'
      ? chunkMarkedSentences(text, tokenize)
      : (wordSeparator(pack) === '' ? chunkUnspacedPhrases(text, tokenize) : chunkPhrases(text)).map(
          (phrase) => ({ text: phrase }),
        )
  const phrases = chunks.map((chunk) => {
    const startMs = endMs
    endMs += Math.max(1, countReadingUnits(chunk.text, pack)) * MS_PER_UNIT
    return { ...chunk, glossL1: '', prosodyMarkup: chunk.text, startMs, endMs, unitIds: [] }
  })
  return {
    id,
    pairId: pack.pairId,
    title: topic,
    unitCount: countReadingUnits(text, pack),
    verifiedCoverage,
    audioUrl: '',
    phrases,
    shadowingSentenceIndices: [],
    speakingPromptL1: '',
    speakingCues: [],
    comprehensionQuestions: [],
  }
}
