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
import { voiceText } from './voiceText'

/**
 * Everything `scripts/generate-seed-audio.py --pack he-uk` has to produce, with the voice of
 * every clip. Must not depend on the generated timings.
 */

const FEMALE = 'uk-f1'
const MALE = 'uk-m1'

/** Shared out by name, so that adding content never changes what is already there. */
const eitherVoice = (path: string) =>
  [...path].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 2 === 0 ? FEMALE : MALE

const clip = (path: string, text: string, speakerId = eitherVoice(path)) => ({
  path,
  text: voiceText(text),
  speakerId,
  dialect: 'standard',
})

export const audioJobs = {
  words: lexiconSources.map(({ id, spoken }) => clip(wordPath(id), spoken)),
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
    phrases: phrases.map(([text]) => voiceText(text)),
    speakerIds: phrases.map(() => speakerId),
  })),
}
