import { stripStress } from '../../../engine/stress'
import { foundationAudioPath, foundationAudioTexts } from './foundationSources'
import { lexiconSources } from './lexiconSources'
import { passageSources } from './passageSources'
import {
  callPath,
  exchangeSources,
  patternImitationPath,
  patternIntroPath,
  patternSources,
  replyPath,
} from './patternSources'
import { hvptPath, seedHvpt } from './seedHvpt'
import { letterAudioPath, letterAudioWords } from './seedLetters'
import { wordPath } from './seedLexicon'
import { passagePath } from './seedPassages'
import { probeWordPath, semanticProbeSources } from './seedProbes'

/**
 * Everything `scripts/generate-seed-audio.py --pack he-ru` has to produce, with the voice of
 * every clip. The voices get the text without stress marks: at a mark they break the word and
 * read the rest of it letter by letter. Must not depend on the generated timings.
 */

const FEMALE = 'ru-f1'
const MALE = 'ru-m1'

/** Shared out by name, so that adding content never changes what is already there. */
const eitherVoice = (path: string) =>
  [...path].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 2 === 0 ? FEMALE : MALE

/**
 * Both voices always say `за́мок` and `ре́ки`, whatever the sentence. Written like this, they
 * stress the other syllable.
 */
const RESPELLED: [string, string][] = [
  ['замо́к', 'за мок'],
  ['реки́', 'ри ки'],
]

/** What a voice is given to read. */
const spoken = (text: string) =>
  stripStress(RESPELLED.reduce((result, [word, sound]) => result.replaceAll(word, sound), text))

const clip = (path: string, text: string, speakerId = eitherVoice(path)) => ({
  path,
  text: spoken(text),
  speakerId,
  dialect: 'standard',
})

export const audioJobs = {
  words: lexiconSources
    .map(({ id, stressed }) => clip(wordPath(id), stressed))
    // A few numbers share the recording of the ear training.
    .filter(({ path }) => path.startsWith('words/')),
  probe: semanticProbeSources.map(({ id, stressed }) => clip(probeWordPath(id), stressed, FEMALE)),
  hvpt: seedHvpt.pairs.flatMap(({ words, speakerIds = seedHvpt.speakerIds }) =>
    words.flatMap((word) =>
      speakerIds.map((speakerId) => clip(hvptPath(word, speakerId), word, speakerId)),
    ),
  ),
  patterns: [
    ...exchangeSources.flatMap(({ id, call, reply }) => [
      clip(callPath(id), call, MALE),
      clip(replyPath(id), reply, FEMALE),
    ]),
    ...patternSources.flatMap(({ id, intro, imitations }) => [
      clip(patternIntroPath(id), intro.chunks.join(' ')),
      ...imitations.map(({ sentence }, i) => clip(patternImitationPath(id, i), sentence)),
    ]),
  ],
  foundations: foundationAudioTexts.map((text) => clip(foundationAudioPath(text), text)),
  letters: letterAudioWords.map((word) => clip(letterAudioPath(word), word)),
  passages: passageSources.map(({ id, speakerId, phrases }) => ({
    id,
    path: passagePath(id),
    dialect: 'standard',
    phrases: phrases.map(([text]) => spoken(text)),
    speakerIds: phrases.map(() => speakerId),
  })),
}
