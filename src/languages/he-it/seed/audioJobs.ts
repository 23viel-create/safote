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
 * Everything `scripts/generate-seed-audio.py --pack he-it` has to produce, with the voice of
 * every clip. Must not depend on the generated timings.
 */

const WOMAN = 'it-f1'
const MAN = 'it-m1'
const VOICES = [WOMAN, MAN, 'it-f2', 'it-m2']

/** Who says something about themselves has to fit the ending of the word. */
const speaksAsWoman = (text: string) => /\b(?:arrivata|arrabbiata|stanca)\b/.test(text)
const speaksAsMan = (text: string) => /\b(?:sono (?:andato|annoiato)|stanco|piccolo andavo)\b/i.test(text)

/** Shared out by name, so that adding content never changes what is already there. */
const voiceFor = (path: string, text: string) => {
  if (speaksAsWoman(text)) return WOMAN
  if (speaksAsMan(text)) return MAN
  const sum = [...path].reduce((total, char) => total + char.charCodeAt(0), 0)
  return VOICES[sum % VOICES.length]!
}

const clip = (path: string, text: string, speakerId = voiceFor(path, text)) => ({
  path,
  text: voiced(text),
  speakerId,
  dialect: 'it_it',
})

export const audioJobs = {
  words: lexiconSources.map(({ id, text }) => clip(wordPath(id), text)),
  probe: semanticProbeSources.map(({ id, text }) => clip(probeWordPath(id), text, WOMAN)),
  hvpt: hvptClips.map(({ word, speakerId }) => clip(hvptPath(word, speakerId), word, speakerId)),
  patterns: [
    // The two sides of an exchange are two people.
    ...exchangeSources.flatMap(({ id, call, reply }) => [
      clip(callPath(id), call, WOMAN),
      clip(replyPath(id), reply, MAN),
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
    dialect: 'it_it',
    phrases: phrasesOf(id).map(({ text }) => text),
    speakerIds: phrasesOf(id).map(() => speakerId),
  })),
}
