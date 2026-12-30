import { withoutSoundMarks } from '../sounds'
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
import { hvptClips, hvptPath } from './seedHvpt'
import { letterAudioPath, letterAudioWords } from './seedLetters'
import { wordPath } from './seedLexicon'
import { passagePath } from './seedPassages'
import { probeWordPath, semanticProbeSources } from './seedProbes'
import { printed } from './wordForms'

/**
 * Everything `scripts/generate-seed-audio.py --pack he-am` has to produce, with the voice of
 * every clip. Must not depend on the generated timings.
 */

const VOICES = ['am-f1', 'am-m1'] as const
/** The voices speak the Amharic of Addis Ababa. */
const DIALECT = 'addis'

/** Shared out by name, so that adding content never changes what is already there. */
const voiceFor = (path: string) => {
  const sum = [...path].reduce((total, char) => total + char.charCodeAt(0), 0)
  return VOICES[sum % VOICES.length]!
}

/**
 * The voices read a word with two readings in one way only, and take no notice of the sign for a
 * long letter. Writing the letter twice does make them hold it. Only for the pairs whose point
 * is that length, and never displayed; a person should record these first.
 */
const RESPELLED: Readonly<Record<string, string>> = {
  'አለ+': 'አልለ',
  'ገና+': 'ገንና',
  'ለጋ+': 'ለግጋ',
  'ሰፊ+': 'ሰፍፊ',
  'ዋና+': 'ዋንና',
  'ሽፍ+ታ': 'ሽፍፍታ',
  'ይሰ+ማ+ል': 'ይስሰምማል',
}

/** What a voice is given to read: ordinary print. */
const spoken = (text: string) => printed(withoutMarks(text))

const clip = (path: string, text: string, speakerId: string = voiceFor(path)) => ({
  path,
  text,
  speakerId,
  dialect: DIALECT,
})

export const audioJobs = {
  words: lexiconSources.map(({ id, marked }) => clip(wordPath(id), spoken(marked))),
  probe: semanticProbeSources.map(({ id, text }) => clip(probeWordPath(id), text, 'am-f1')),
  hvpt: hvptClips.map(({ word, speakerId }) =>
    clip(hvptPath(word, speakerId), RESPELLED[word] ?? withoutSoundMarks(word), speakerId),
  ),
  patterns: [
    // The two sides of an exchange are two people.
    ...exchangeSources.flatMap(({ id, call, reply }) => [
      clip(callPath(id), spoken(call), VOICES[0]),
      clip(replyPath(id), spoken(reply), VOICES[1]),
    ]),
    ...patternSources.flatMap(({ id, intro, imitations }) => [
      clip(patternIntroPath(id), spoken(intro.chunks.join(' '))),
      ...imitations.map(({ sentence }, i) => clip(patternImitationPath(id, i), spoken(sentence))),
    ]),
  ],
  foundations: foundationAudioTexts.map((text) => clip(foundationAudioPath(text), spoken(text))),
  letters: letterAudioWords.map((word) => clip(letterAudioPath(word), word)),
  passages: passageSources.map(({ id, speakerId }) => ({
    id,
    path: passagePath(id),
    dialect: DIALECT,
    phrases: phrasesOf(id).map(({ text }) => text),
    speakerIds: phrasesOf(id).map(() => speakerId),
  })),
}
