import { foundationAudioPath, foundationAudioTexts } from './foundationSources'
import { print } from '../sounds'
import { lexiconSources } from './lexiconSources'
import { passageSources } from './passageSources'
import { phrasesOf } from './passageText'
import {
  callPath,
  exchangeSources,
  patternImitationPath,
  patternIntroPath,
  patternSources,
  replyPath,
} from './patternSources'
import { SPEAKERS, hvptClips, hvptPath } from './seedHvpt'
import { letterAudioPath, letterAudioWords } from './seedLetters'
import { wordPath } from './seedLexicon'
import { passagePath } from './seedPassages'
import { probeWordPath, semanticProbeSources } from './seedProbes'

/**
 * Everything `scripts/generate-seed-audio.py --pack he-ko` has to produce, with the voice of
 * every clip. Must not depend on the generated timings.
 */

const DIALECT = 'seoul'

/** Sentences are read at an ordinary pace. */
const SENTENCE_SPEAKERS = ['ko-f1', 'ko-m1', 'ko-m2']

/** Shared out by name, so that adding content never changes what is already there. */
const voiceFor = (path: string, voices: readonly string[] = SPEAKERS) => {
  const sum = [...path].reduce((total, char) => total + char.charCodeAt(0), 0)
  return voices[sum % voices.length]!
}

/** What the voices get instead of the printed text, where they misread it. Never displayed. */
const RESPELLED: Readonly<Record<string, string>> = {}

const clip = (path: string, source: string, speakerId?: string) => {
  const text = print(source)
  return {
    path,
    text: RESPELLED[text] ?? text,
    speakerId: speakerId ?? voiceFor(path),
    dialect: DIALECT,
  }
}

const sentence = (path: string, source: string) =>
  clip(path, source, voiceFor(path, SENTENCE_SPEAKERS))

export const audioJobs = {
  words: lexiconSources.map(({ id, text }) => clip(wordPath(id), text)),
  probe: semanticProbeSources.map(({ id, text }) => clip(probeWordPath(id), text, 'ko-f1')),
  hvpt: hvptClips.map(({ word, speakerId }) => clip(hvptPath(word, speakerId), word, speakerId)),
  patterns: [
    // The two sides of an exchange are two people.
    ...exchangeSources.flatMap(({ id, call, reply }) => [
      clip(callPath(id), call, 'ko-f1'),
      clip(replyPath(id), reply, 'ko-m1'),
    ]),
    ...patternSources.flatMap(({ id, intro, imitations }) => [
      sentence(patternIntroPath(id), intro.chunks.join(' ')),
      ...imitations.map((item, i) => sentence(patternImitationPath(id, i), item.sentence)),
    ]),
  ],
  foundations: foundationAudioTexts.map((text) => clip(foundationAudioPath(text), text)),
  letters: letterAudioWords.map((script) => clip(letterAudioPath(script), script)),
  passages: passageSources.map(({ id, speakerId }) => ({
    id,
    path: passagePath(id),
    dialect: DIALECT,
    phrases: phrasesOf(id).map(({ text }) => text),
    speakerIds: phrasesOf(id).map(() => speakerId),
  })),
}
