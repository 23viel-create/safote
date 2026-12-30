import { WORD } from '../letters'
import type { Dialect } from '../sounds'
import { yiddishToTtsPhonetic } from '../tts'
import { foundationAudioPath, foundationAudioTexts } from './foundationSources'
import { lexiconSources } from './lexiconSources'
import { passageSources } from './passageSources'
import { phraseSourcesOf } from './passageText'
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
import { probeSounds, probeWordPath, semanticProbeSources } from './seedProbes'
import { markedWord, printed } from './wordForms'

/**
 * Everything `scripts/generate-seed-audio.py --pack he-yi` has to produce, with the voice of
 * every clip. Must not depend on the generated timings.
 *
 * No voice speaks Yiddish, and a Hebrew one would teach the very accent that is to be unlearned.
 * So Austrian voices are given a German respelling (`tts.ts`), which is never displayed.
 */

const VOICES: Readonly<Record<Dialect, readonly [string, string]>> = {
  yivo: ['yi-f1', 'yi-m1'],
  hasidic: ['yi-hf1', 'yi-hm1'],
}

/** Shared out by name, so that adding content never changes what is already there. */
const voiceFor = (path: string, dialect: Dialect = 'yivo') => {
  const sum = [...path].reduce((total, char) => total + char.charCodeAt(0), 0)
  return VOICES[dialect][sum % 2]!
}

/** A text as a German voice has to see it to say it in Yiddish. */
const spoken = (text: string, dialect: Dialect) =>
  printed(text)
    .replace(WORD, (word) => yiddishToTtsPhonetic(markedWord(word), dialect))
    .replace(/[„”]/g, '')

const clip = (path: string, text: string, speakerId: string = voiceFor(path)) => ({
  path,
  text: spoken(text, dialectOf(speakerId)),
  speakerId,
  dialect: dialectOf(speakerId),
})

const clipIn = (dialect: Dialect | undefined, path: string, text: string) =>
  clip(path, text, voiceFor(path, dialect))

export const audioJobs = {
  words: lexiconSources.map(({ id, marked }) => clip(wordPath(id), marked)),
  probe: semanticProbeSources.map(({ id, text }) => ({
    ...clip(probeWordPath(id), '', 'yi-f1'),
    text: yiddishToTtsPhonetic(probeSounds[id] ?? text, 'yivo'),
  })),
  hvpt: hvptClips.map(({ word, speakerId }) => clip(hvptPath(word, speakerId), word, speakerId)),
  patterns: [
    // The two sides of an exchange are two people.
    ...exchangeSources.flatMap(({ id, call, reply, dialect = 'yivo' }) => [
      clip(callPath(id), call, VOICES[dialect][0]),
      clip(replyPath(id), reply, VOICES[dialect][1]),
    ]),
    ...patternSources.flatMap(({ id, introDialect, intro, imitations }) => [
      clipIn(introDialect, patternIntroPath(id), intro.chunks.join(' ')),
      ...imitations.map(({ sentence }, i) => clip(patternImitationPath(id, i), sentence)),
    ]),
  ],
  foundations: foundationAudioTexts.map(({ text, dialect }) =>
    clipIn(dialect, foundationAudioPath(text, dialect), text),
  ),
  letters: letterAudioWords.map(({ word, dialect }) =>
    clipIn(dialect, letterAudioPath(word, dialect), word),
  ),
  passages: passageSources.map(({ id }) => {
    const phrases = phraseSourcesOf(id)
    const dialects = new Set(phrases.map(({ speakerId }) => dialectOf(speakerId)))
    return {
      id,
      path: passagePath(id),
      dialect: dialects.size > 1 ? 'mixed' : [...dialects][0]!,
      phrases: phrases.map(({ text, speakerId }) => spoken(text, dialectOf(speakerId))),
      speakerIds: phrases.map(({ speakerId }) => speakerId),
    }
  }),
}
