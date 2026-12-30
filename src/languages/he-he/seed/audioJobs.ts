import { pointed } from '../niqqud'
import { foundationAudioPath, foundationAudioTexts } from './foundationSources'
import { lexiconSources } from './lexiconSources'
import { spokenPhrasesOf } from './passageText'
import { passageSources } from './passageSources'
import {
  callPath,
  exchangeSources,
  patternImitationPath,
  patternIntroPath,
  patternSources,
  replyPath,
} from './patternSources'
import { VOICES, hvptClips, hvptPath } from './seedHvpt'
import { letterAudioPath, letterAudioWords } from './seedLetters'
import { wordPath } from './seedLexicon'
import { passagePath } from './seedPassages'
import { probeWordPath, semanticProbeSources } from './seedProbes'

/**
 * Everything `scripts/generate-seed-audio.py --pack he-he` has to produce. The voices get the
 * text with vowel points, since plain spelling would let them guess: `סֵפֶר` or `סַפָּר`. The points
 * never reach a screen that is meant to be without them. Must not depend on generated timings.
 */

const DIALECT = 'israeli'

/** The two ordinary voices, shared out by name, so that new content never changes old clips. */
const voiceFor = (path: string) =>
  VOICES[[...path].reduce((total, char) => total + char.charCodeAt(0), 0) % 2]!

/** Texts that the voices read wrongly, and what makes them read it right. Never displayed. */
const RESPELLED: Readonly<Record<string, string>> = {
  // Without a letter that can only be a K, the voices say it as in מחיר.
  'אֲנִי מֵכִּיר': 'אֲנִי מֵקִיר',
  // The voices take a Shva here for the old employee, and say both words the same.
  וְתִיק: 'וֶתִיק',
}

/**
 * The voices read full spelling with points worse than the older, shorter spelling: they say a
 * doubled letter twice, and take the Vav of `תּוֹדָה` for a V. None of this changes what is said.
 */
const easierToRead = (text: string) =>
  text
    .replace(/([וי])([\u05b0-\u05bc]+)\1(?![\u05b0-\u05bc])/g, '$1$2')
    .replace(/\u05b7יי(?![\u05b0-\u05bc])/g, '\u05b7י')
    // A dagesh is heard only in these three letters.
    .replace(/(?<![בכפ])\u05bcוֹ/g, 'וֹ')
    .replace(/תוֹכְנִי/g, 'תוכני')

/** Signs that a voice may read aloud or stumble over. */
const spoken = (text: string) => {
  const source = pointed(text)
  return (
    RESPELLED[source] ??
    easierToRead(source).replace(/ ?– ?/g, ', ').replaceAll('־', ' ').replace(/[״[\]]/g, '')
  )
}

const clip = (path: string, text: string, speakerId: string = voiceFor(path)) => ({
  path,
  text: spoken(text),
  speakerId,
  dialect: DIALECT,
})

export const audioJobs = {
  words: lexiconSources.map(({ id, spoken: text }) => clip(wordPath(id), text)),
  probe: semanticProbeSources.map(({ id, spoken: text }) => clip(probeWordPath(id), text, 'he-f1')),
  hvpt: hvptClips.map(({ word, speakerId }) => clip(hvptPath(word, speakerId), word, speakerId)),
  patterns: [
    // The two sides of an exchange are two people.
    ...exchangeSources.flatMap(({ id, call, reply }) => [
      clip(callPath(id), call, 'he-f1'),
      clip(replyPath(id), reply, 'he-m1'),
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
    phrases: spokenPhrasesOf(id).map(spoken),
    speakerIds: spokenPhrasesOf(id).map(() => speakerId),
    dialect: DIALECT,
  })),
}
