import { ACUTE } from '../syllables'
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
import { hvptClips, hvptPath } from './seedHvpt'
import { letterAudioPath, letterAudioWords } from './seedLetters'
import { wordPath } from './seedLexicon'
import { passagePath } from './seedPassages'
import { probeWordPath, semanticProbeSources } from './seedProbes'
import { voiced } from './spokenText'

/**
 * Everything `scripts/generate-seed-audio.py --pack he-ro` has to produce, with the voice of
 * every clip. Must not depend on the generated timings.
 */

const WOMAN = 'ro-f1'
const MAN = 'ro-m1'
const VOICES = [WOMAN, MAN, 'ro-f2', 'ro-m2']

/** Shared out by name, so that adding content never changes what is already there. */
const voiceFor = (path: string) => {
  const sum = [...path].reduce((total, char) => total + char.charCodeAt(0), 0)
  return VOICES[sum % VOICES.length]!
}

/**
 * The voices ignore a stress mark, and read `copii` the same for "copies" and "children". Written
 * with another vowel they do lengthen the right one. Never displayed.
 */
const RESPELLED: Readonly<Record<string, string>> = { cópii: 'coopii', copíi: 'copiii' }

const respell = (text: string) =>
  voiced(text)
    .replace(/[\p{L}\p{M}]+/gu, (word) => RESPELLED[word] ?? word)
    .normalize('NFD')
    .replaceAll(ACUTE, '')
    .normalize('NFC')

const clip = (path: string, text: string, speakerId = voiceFor(path)) => ({
  path,
  text: respell(text),
  speakerId,
  dialect: 'ro_ro',
})

export const audioJobs = {
  words: lexiconSources.map(({ id, text }) => clip(wordPath(id), text)),
  probe: semanticProbeSources.map(({ id, text }) => clip(probeWordPath(id), text, WOMAN)),
  hvpt: hvptClips.map(({ word, speakerId }) => clip(hvptPath(word, speakerId), word, speakerId)),
  patterns: [
    // The two sides of an exchange are two people.
    ...exchangeSources.flatMap(({ id, call, reply, replyIsWoman }) => [
      clip(callPath(id), call, replyIsWoman ? MAN : WOMAN),
      clip(replyPath(id), reply, replyIsWoman ? WOMAN : MAN),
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
    dialect: 'ro_ro',
    phrases: phrasesOf(id).map(({ spoken }) => spoken),
    speakerIds: phrasesOf(id).map(() => speakerId),
  })),
}
