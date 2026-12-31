import { voiceText } from '../voice'
import { foundationAudioPath, foundationAudioTexts } from './foundationSources'
import { lexiconSources } from './lexiconSources'
import { passageSources } from './passageSources'
import { linesOf } from './passageText'
import {
  callPath,
  exchangeSources,
  patternImitationPath,
  patternIntroPath,
  patternSources,
  replyPath,
} from './patternSources'
import { hvptClips, hvptPath } from './seedHvpt'
import { letterAudioPath, letterAudioWords } from './seedLetters'
import { wordPath } from './seedLexicon'
import { passagePath } from './seedPassages'
import { probeWordPath, semanticProbeSources } from './seedProbes'
import { mark } from './wordForms'

/**
 * Everything `scripts/generate-seed-audio.py --pack he-tl` has to produce, with the voice of every
 * clip. Must not depend on the generated timings.
 */

const VOICES = ['fil-f', 'fil-m'] as const
const DIALECT = 'manila'

/** Shared out by name, so that adding content never changes what is already there. */
const voiceFor = (path: string) =>
  VOICES[[...path].reduce((total, char) => total + char.charCodeAt(0), 0) % VOICES.length]!

/** For one short syllable the service reports no usable end of speech in the voice of a woman. */
const BY_A_MAN = new Set(['ka', 'ko', 'jeep'])

const clip = (path: string, text: string, speakerId: string = voiceFor(path)) => ({
  path,
  text: voiceText(mark(text)),
  speakerId,
  dialect: DIALECT,
})

export const audioJobs = {
  words: lexiconSources.map(({ id, marked }) => clip(wordPath(id), marked, BY_A_MAN.has(id) ? 'fil-m' : undefined)),
  probe: semanticProbeSources.map(({ id, text }) => clip(probeWordPath(id), text, 'fil-f')),
  hvpt: hvptClips.map(({ word, speakerId }) => clip(hvptPath(word, speakerId), word, speakerId)),
  patterns: [
    // The two sides of an exchange are two people.
    ...exchangeSources.flatMap(({ id, call, reply }) => [
      clip(callPath(id), call, 'fil-f'),
      clip(replyPath(id), reply, 'fil-m'),
    ]),
    ...patternSources.flatMap(({ id, intro, imitations }) => [
      clip(patternIntroPath(id), intro.chunks.join(' ')),
      ...imitations.map(({ sentence }, i) => clip(patternImitationPath(id, i), sentence)),
    ]),
  ],
  foundations: foundationAudioTexts.map((text) => clip(foundationAudioPath(text), text)),
  letters: letterAudioWords.map((word) => clip(letterAudioPath(word), word)),
  passages: passageSources.map(({ id, speakerId }) => ({
    id,
    path: passagePath(id),
    dialect: DIALECT,
    phrases: linesOf(id).map(([text]) => voiceText(mark(text))),
    speakerIds: linesOf(id).map(() => speakerId),
  })),
}
