import { foundationAudioPath, foundationAudioTexts } from './foundationSources'
import { letterAudioPath, letterAudioWords } from './seedLetters'
import { patternImitationPath, patternIntroPath, patternSources } from './patternSources'
import { passageSources, phraseText } from './passageSources'
import { wordPath } from './seedCatalog'
import { seedHvpt } from './seedHvpt'
import { seedUnits } from './seedLexicon'

/**
 * Everything `scripts/generate-seed-audio.py` has to produce. Paths have no extension.
 * Must not depend on the generated timings.
 */

/** Respellings for words the voice would read as a different homograph. */
const SPOKEN: Record<string, string> = {
  live: 'liv', // the verb /lɪv/, not the adjective /laɪv/
}

const spoken = (text: string) => SPOKEN[text] ?? text

export const audioJobs = {
  words: seedUnits
    .map(({ id, text }) => ({ path: wordPath(id), text: spoken(text) }))
    .filter(({ path }) => path.startsWith('words/')),
  hvpt: seedHvpt.pairs.flatMap(({ words, speakerIds = seedHvpt.speakerIds }) =>
    words.flatMap((word, wordIndex) =>
      speakerIds.map((speakerId) => ({
        path: `hvpt/${word}_${speakerId}`,
        text: spoken(word),
        speakerId,
        wordIndex,
      })),
    ),
  ),
  patterns: patternSources.flatMap(({ id, intro, imitations }) => [
    { path: patternIntroPath(id), text: intro.chunks.join(' ') },
    ...imitations.map(({ sentence }, i) => ({ path: patternImitationPath(id, i), text: sentence })),
  ]),
  foundations: foundationAudioTexts.map((text) => ({ path: foundationAudioPath(text), text })),
  letters: letterAudioWords.map((word) => ({ path: letterAudioPath(word), text: spoken(word) })),
  passages: passageSources.map((source) => ({
    id: source.id,
    path: `passages/${source.id}`,
    phrases: source.phrases.map(phraseText),
  })),
}
