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
 * Everything `scripts/generate-seed-audio.py --pack he-el` has to produce, with the voice of
 * every clip. Must not depend on the generated timings.
 */

const WOMAN = 'el-f1'
const MAN = 'el-m1'
const VOICES = [WOMAN, MAN, 'el-f2', 'el-m2']

/** Who says something about themselves has to fit the ending of the word. */
const speaksAsMan = (text: string) => /είμαι πολύ κουρασμένος|^κουρασμένος$/iu.test(text)

/** Shared out by name, so that adding content never changes what is already there. */
const voiceFor = (path: string, text: string) => {
  if (speaksAsMan(text)) return MAN
  const sum = [...path].reduce((total, char) => total + char.charCodeAt(0), 0)
  return VOICES[sum % VOICES.length]!
}

const clip = (path: string, text: string, speakerId = voiceFor(path, text)) => ({
  path,
  text: voiced(text),
  speakerId,
  dialect: 'el_gr',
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
    dialect: 'el_gr',
    phrases: phrasesOf(id).map(({ source }) => voiced(source)),
    speakerIds: phrasesOf(id).map(() => speakerId),
  })),
}
