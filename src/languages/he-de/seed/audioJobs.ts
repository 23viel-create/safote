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
 * Everything `scripts/generate-seed-audio.py --pack he-de` has to produce, with the voice of
 * every clip. A text of one region is read by a voice from there. Must not depend on the
 * generated timings.
 */

const VOICES: Readonly<Record<Dialect, readonly string[]>> = {
  de_de: ['de-f', 'de-m'],
  de_at: ['at-f', 'at-m'],
  de_ch: ['ch-f', 'ch-m'],
}

/** Shared out by name, so that adding content never changes what is already there. */
const voiceFor = (path: string, dialect: Dialect = 'de_de') => {
  const voices = VOICES[dialect]
  const sum = [...path].reduce((total, char) => total + char.charCodeAt(0), 0)
  return voices[sum % voices.length]!
}

/**
 * What makes the voices say the right thing. Never displayed. They read `Chuzpe` with `sch`, and
 * the Austrian ones read `-ig` as people do in Hanover, while in Vienna it ends in a k.
 */
const respell = (text: string, speakerId: string) => {
  const readable = text.replace('Chuzpe', 'Huzpe')
  return dialectOf(speakerId) === 'de_at' ? readable.replace(/ig(?!\p{L})/gu, 'ick') : readable
}

const clip = (path: string, text: string, speakerId = voiceFor(path)) => ({
  path,
  text: respell(text, speakerId),
  speakerId,
  dialect: dialectOf(speakerId),
})

export const audioJobs = {
  words: lexiconSources.map(({ id, text, dialect }) =>
    clip(wordPath(id), text, voiceFor(wordPath(id), dialect)),
  ),
  probe: semanticProbeSources.map(({ id, text }) => clip(probeWordPath(id), text, 'de-f')),
  hvpt: hvptClips.map(({ word, speakerId }) => clip(hvptPath(word, speakerId), word, speakerId)),
  patterns: [
    // The two sides of an exchange are two people.
    ...exchangeSources.flatMap(({ id, call, reply, dialect = 'de_de' }) => [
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
    phrases: phrasesOf(id).map(({ spoken }) => respell(spoken, speakerId)),
    speakerIds: phrasesOf(id).map(() => speakerId),
  })),
}
