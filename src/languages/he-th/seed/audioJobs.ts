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
import { voiced } from './thaiText'

/**
 * Everything `scripts/generate-seed-audio.py --pack he-th` has to produce, with the voice of
 * every clip. Must not depend on the generated timings.
 */

const DIALECT = 'bangkok'

const PEOPLE = ['th-f', 'th-m']

/** Shared out by name, so that adding content never changes what is already there. */
const voiceFor = (path: string, voices: readonly string[] = SPEAKERS) => {
  const sum = [...path].reduce((total, char) => total + char.charCodeAt(0), 0)
  return voices[sum % voices.length]!
}

/** A man says `ครับ` and `ผม`, and a woman says `ค่ะ` and `ฉัน`, never the other way round. */
const speakerOf = (path: string, source: string) => {
  const words = source.split(/[ =]/)
  if (words.some((word) => ['ครับ', 'คับ', 'นะครับ', 'ผม'].includes(word))) return 'th-m'
  if (words.some((word) => ['ค่ะ', 'คะ', 'นะคะ', 'ฉัน', 'ดิฉัน'].includes(word))) return 'th-f'
  return voiceFor(path, PEOPLE)
}

const clip = (path: string, source: string, speakerId = speakerOf(path, source)) => ({
  path,
  text: voiced(source),
  speakerId,
  dialect: DIALECT,
})

export const audioJobs = {
  words: lexiconSources.map(({ id, text }) => clip(wordPath(id), text)),
  // These words are in no table, because no text may use them.
  probe: semanticProbeSources.map(({ id, text }) => ({
    path: probeWordPath(id), text, speakerId: 'th-f', dialect: DIALECT,
  })),
  hvpt: hvptClips.map(({ word, source, speakerId }) => clip(hvptPath(word, speakerId), source, speakerId)),
  patterns: [
    ...exchangeSources.flatMap(({ id, asks, call, reply }) => [
      clip(callPath(id), call, asks === 'woman' ? 'th-f' : 'th-m'),
      clip(replyPath(id), reply, asks === 'woman' ? 'th-m' : 'th-f'),
    ]),
    ...patternSources.flatMap(({ id, intro, imitations }) => [
      clip(patternIntroPath(id), intro.chunks.join(' ')),
      ...imitations.map((item, i) => clip(patternImitationPath(id, i), item.sentence)),
    ]),
  ],
  foundations: foundationAudioTexts.map((text) => clip(foundationAudioPath(text), text)),
  letters: letterAudioWords.map((word) => clip(letterAudioPath(word), word)),
  passages: passageSources.map(({ id, speakerId }) => {
    const phrases = phrasesOf(id)
    return {
      id,
      path: passagePath(id),
      dialect: DIALECT,
      phrases: phrases.map(({ voiced: text }) => text),
      endsSentence: phrases.map(({ endsSentence }) => endsSentence),
      speakerIds: phrases.map(() => speakerId),
    }
  }),
}
