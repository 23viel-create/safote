import { foundationAudioPath, foundationAudioTexts } from './foundationSources'
import { print } from './japaneseText'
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
 * Everything `scripts/generate-seed-audio.py --pack he-ja` has to produce, with the voice of
 * every clip. Must not depend on the generated timings.
 */

const DIALECT = 'tokyo'

/** Sentences are read at an ordinary pace. */
const SENTENCE_SPEAKERS = ['ja-f1', 'ja-m1']

/** Shared out by name, so that adding content never changes what is already there. */
const voiceFor = (path: string, voices: readonly string[] = SPEAKERS) => {
  const sum = [...path].reduce((total, char) => total + char.charCodeAt(0), 0)
  return voices[sum % voices.length]!
}

/**
 * What the voices get instead of the printed text, so that they say the right word: kana hides
 * the melody of a word, and some kanji have two readings. Only for the voices, never displayed.
 */
const RESPELLED: Readonly<Record<string, string>> = {
  くろ: '黒',
  くうろ: '空路',
  きて: '来て',
  きって: '切手',
  いか: '以下',
  いっか: '一家',
  さか: '坂',
  さっか: '作家',
  おっと: '夫',
  こうこう: '高校',
  きねん: '記念',
  きんえん: '禁煙',
  よっか: '四日',
  ようか: '八日',
  さんびゃく: '三百',
  ろっぴゃく: '六百',
  みっつ: '三つ',
  むっつ: '六つ',
  // Alone, this would be said as "one day".
  一日: 'ついたち',
  日本: 'にほん',
  // Alone, both voices give these their Chinese reading.
  卵: 'たまご',
  城: 'しろ',
  壁: 'かべ',
  店: 'みせ',
  火: 'ひ',
  船: 'ふね',
  象: 'ぞう',
  車: 'くるま',
  針: 'はり',
  音: 'おと',
  頭: 'あたま',
  魚: 'さかな',
}

/** Texts that one of the two people says with the wrong melody. The other one says them. */
const SAID_ONLY_BY: Readonly<Record<string, string>> = {
  飴: 'ja-m1',
  飴が: 'ja-m1',
}

const clip = (path: string, source: string, speakerId?: string) => {
  const text = print(source)
  return {
    path,
    text: RESPELLED[text] ?? text,
    speakerId: speakerId ?? SAID_ONLY_BY[text] ?? voiceFor(path),
    dialect: DIALECT,
  }
}

const sentence = (path: string, source: string) =>
  clip(path, source, voiceFor(path, SENTENCE_SPEAKERS))

export const audioJobs = {
  words: lexiconSources.map(({ id, text }) => clip(wordPath(id), text)),
  probe: semanticProbeSources.map(({ id, text }) => clip(probeWordPath(id), text, 'ja-f1')),
  hvpt: hvptClips.map(({ word, speakerId }) => clip(hvptPath(word, speakerId), word, speakerId)),
  patterns: [
    // The two sides of an exchange are two people.
    ...exchangeSources.flatMap(({ id, call, reply }) => [
      clip(callPath(id), call, 'ja-f1'),
      clip(replyPath(id), reply, 'ja-m1'),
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
