import type { Dialect } from '../sounds'
import { foundationAudioPath, foundationAudioTexts, withoutMarks } from './foundationSources'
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
import { dialectOf, hvptClips, hvptPath } from './seedHvpt'
import { letterAudioPath, letterAudioWords } from './seedLetters'
import { wordPath } from './seedLexicon'
import { passagePath } from './seedPassages'
import { probeWordPath, semanticProbeSources } from './seedProbes'

/**
 * Everything `scripts/generate-seed-audio.py --pack he-es` has to produce, with the voice of
 * every clip. A text of one region is read by a voice from there. Must not depend on the
 * generated timings.
 */

const VOICES: Readonly<Record<Dialect, readonly string[]>> = {
  neutral_latam: ['es-co-f', 'es-mx-m', 'es-mx-f', 'es-co-m'],
  rioplatense: ['es-ar-f', 'es-ar-m'],
  castilian: ['es-es-m', 'es-es-f'],
}

/** Shared out by name, so that adding content never changes what is already there. */
const voiceFor = (path: string, dialect: Dialect = 'neutral_latam') => {
  const voices = VOICES[dialect]
  const sum = [...path].reduce((total, char) => total + char.charCodeAt(0), 0)
  return voices[sum % voices.length]!
}

/** Texts that the voices read wrongly, and what makes them read it right. Never displayed. */
const RESPELLED: Readonly<Record<string, string>> = {}

/** What a voice is given to read: ordinary words, which it joins by itself. */
const spoken = (text: string) => {
  const plain = withoutMarks(text)
  return RESPELLED[plain] ?? plain
}

const clip = (path: string, text: string, speakerId = voiceFor(path)) => ({
  path,
  text: spoken(text),
  speakerId,
  dialect: dialectOf(speakerId),
})

export const audioJobs = {
  words: lexiconSources.map(({ id, text, dialect }) =>
    clip(wordPath(id), text, voiceFor(wordPath(id), dialect)),
  ),
  probe: semanticProbeSources.map(({ id, text }) => clip(probeWordPath(id), text, 'es-co-f')),
  hvpt: hvptClips.map(({ word, speakerId }) => clip(hvptPath(word, speakerId), word, speakerId)),
  patterns: [
    // The two sides of an exchange are two people.
    ...exchangeSources.flatMap(({ id, call, reply, dialect = 'neutral_latam' }) => [
      clip(callPath(id), call, VOICES[dialect][0]),
      clip(replyPath(id), reply, VOICES[dialect][1]),
    ]),
    ...patternSources.flatMap(({ id, dialect, intro, imitations }) => [
      clip(patternIntroPath(id), intro.chunks.join(' '), voiceFor(patternIntroPath(id), dialect)),
      ...imitations.map(({ sentence }, i) => {
        const path = patternImitationPath(id, i)
        return clip(path, sentence, voiceFor(path, dialect))
      }),
    ]),
  ],
  foundations: foundationAudioTexts.map(({ text, dialect }) => {
    const path = foundationAudioPath(text, dialect)
    return clip(path, text, voiceFor(path, dialect))
  }),
  letters: letterAudioWords.map((word) => clip(letterAudioPath(word), word)),
  passages: passageSources.map(({ id, speakerId }) => ({
    id,
    path: passagePath(id),
    dialect: dialectOf(speakerId),
    phrases: phrasesOf(id).map(({ text }) => spoken(text)),
    speakerIds: phrasesOf(id).map(() => speakerId),
  })),
}
