import { print } from './chineseText'
import { foundationAudioPath, foundationAudioTexts } from './foundationSources'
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
 * Everything `scripts/generate-seed-audio.py --pack he-zh` has to produce, with the voice of
 * every clip. Must not depend on the generated timings.
 */

const DIALECT = 'mandarin'

const SENTENCE_SPEAKERS = ['zh-f1', 'zh-m1', 'zh-f2', 'zh-m2']

/** Shared out by name, so that adding content never changes what is already there. */
const voiceFor = (path: string, voices: readonly string[] = SPEAKERS) => {
  const sum = [...path].reduce((total, char) => total + char.charCodeAt(0), 0)
  return voices[sum % voices.length]!
}

/** Characters that the voices would read as another word, and what makes them read it right. */
const RESPELLED: Readonly<Record<string, string>> = {
  // Alone, the counting word for animals is read as "only".
  只: '隻',
}

const clip = (path: string, source: string, speakerId: string = voiceFor(path)) => {
  const text = print(source)
  return { path, text: RESPELLED[text] ?? text, speakerId, dialect: DIALECT }
}

const sentence = (path: string, source: string) =>
  clip(path, source, voiceFor(path, SENTENCE_SPEAKERS))

export const audioJobs = {
  words: lexiconSources.map(({ id, text }) => clip(wordPath(id), text)),
  probe: semanticProbeSources.map(({ id, text }) => clip(probeWordPath(id), text, 'zh-f1')),
  hvpt: hvptClips.map(({ word, speakerId }) => clip(hvptPath(word, speakerId), word, speakerId)),
  patterns: [
    // The two sides of an exchange are two people.
    ...exchangeSources.flatMap(({ id, call, reply }) => [
      clip(callPath(id), call, 'zh-f1'),
      clip(replyPath(id), reply, 'zh-m1'),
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
