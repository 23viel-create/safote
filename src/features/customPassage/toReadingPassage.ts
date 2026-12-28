import { chunkPhrases } from '../../engine/reading'
import type { CustomPassage, LanguagePack, ReadingPassage } from '../../engine/types'

/** Only the proportions matter: the pacer rescales them to the chosen speed. */
const MS_PER_UNIT = 350

/** A generated text in the form the silent-reading pass expects. It has no audio or glosses. */
export function toReadingPassage(
  { id, topic, text, verifiedCoverage }: CustomPassage,
  pack: LanguagePack,
): ReadingPassage {
  let endMs = 0
  const phrases = chunkPhrases(text).map((phrase) => {
    const startMs = endMs
    endMs += Math.max(1, pack.tokenize(phrase).length) * MS_PER_UNIT
    return { text: phrase, glossL1: '', prosodyMarkup: phrase, startMs, endMs, unitIds: [] }
  })
  return {
    id,
    pairId: pack.pairId,
    title: topic,
    unitCount: pack.tokenize(text).length,
    verifiedCoverage,
    audioUrl: '',
    phrases,
    shadowingSentenceIndices: [],
    speakingPromptL1: '',
    speakingCues: [],
    comprehensionQuestions: [],
  }
}
