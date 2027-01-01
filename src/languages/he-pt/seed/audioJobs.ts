import type { Dialect } from '../sounds'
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
import { dialectOf, hvptClips, hvptPath } from './seedHvpt'
import { letterAudioPath, letterAudioWords } from './seedLetters'
import { wordPath } from './seedLexicon'
import { passagePath } from './seedPassages'
import { probeWordPath, semanticProbeSources } from './seedProbes'
import { said } from './spokenText'

/**
 * Everything `scripts/generate-seed-audio.py --pack he-pt` has to produce, with the voice of
 * every clip. A text of one region is read by a voice from there. Must not depend on the
 * generated timings.
 */

const VOICES: Readonly<Record<Dialect, readonly string[]>> = {
  pt_br: ['pt-br-f', 'pt-br-m'],
  pt_pt: ['pt-pt-f', 'pt-pt-m'],
}

/** Shared out by name, so that adding content never changes what is already there. */
const voiceFor = (path: string, dialect: Dialect = 'pt_br') => {
  const voices = VOICES[dialect]
  const sum = [...path].reduce((total, char) => total + char.charCodeAt(0), 0)
  return voices[sum % voices.length]!
}

/** Texts that the voices read wrongly, and what makes them read it right. Never displayed. */
const RESPELLED: Readonly<Record<string, string>> = {
  // Two words with one spelling. The marks are not Portuguese; they only open or close the vowel.
  'sede-aberta': 'séde',
  'sede-fechada': 'sêde',
}

const clip = (path: string, text: string, speakerId = voiceFor(path)) => ({
  path,
  text: RESPELLED[text] ?? text,
  speakerId,
  dialect: dialectOf(speakerId),
})

export const audioJobs = {
  words: lexiconSources.map(({ id, text, dialect }) =>
    clip(wordPath(id), text, voiceFor(wordPath(id), dialect)),
  ),
  probe: semanticProbeSources.map(({ id, text }) => clip(probeWordPath(id), text, 'pt-br-f')),
  hvpt: hvptClips.map(({ word, speakerId }) => clip(hvptPath(word, speakerId), word, speakerId)),
  patterns: [
    // The two sides of an exchange are two people.
    ...exchangeSources.flatMap(({ id, call, reply, dialect = 'pt_br' }) => [
      clip(callPath(id), said(call), VOICES[dialect][0]),
      clip(replyPath(id), said(reply), VOICES[dialect][1]),
    ]),
    ...patternSources.flatMap(({ id, dialect, intro, imitations }) => [
      clip(patternIntroPath(id), said(intro.chunks.join(' ')), voiceFor(patternIntroPath(id), dialect)),
      ...imitations.map(({ sentence }, i) => {
        const path = patternImitationPath(id, i)
        return clip(path, said(sentence), voiceFor(path, dialect))
      }),
    ]),
  ],
  foundations: foundationAudioTexts.map(({ text, dialect }) => {
    const path = foundationAudioPath(text, dialect)
    return clip(path, text, voiceFor(path, dialect))
  }),
  letters: letterAudioWords.map(({ word, dialect }) => {
    const path = letterAudioPath(word, dialect)
    return clip(path, word, voiceFor(path, dialect))
  }),
  passages: passageSources.map(({ id, speakerId }) => ({
    id,
    path: passagePath(id),
    dialect: dialectOf(speakerId),
    phrases: phrasesOf(id).map(({ spoken }) => spoken),
    speakerIds: phrasesOf(id).map(() => speakerId),
  })),
}
