import { foundationAudioPath, foundationAudioTexts } from './foundationSources'
import { lexiconSources } from './lexiconSources'
import { dialogueSources, passageSources, phraseText } from './passageSources'
import {
  callPath,
  exchangeSources,
  patternImitationPath,
  patternIntroPath,
  patternSources,
  replyPath,
} from './patternSources'
import { dialectPath, dialectWords, hvptPath, hvptWordIds, qalbPath, qalbVariants, seedHvpt } from './seedHvpt'
import { letterAudioPath, letterAudioWords } from './seedLetters'
import { wordPath } from './seedLexicon'
import { passagePath } from './seedPassages'
import { probeWordPath, semanticProbeSources } from './seedProbes'
import { spoken } from './spoken'

/**
 * Everything `scripts/generate-seed-audio.py --pack he-ar` has to produce, with the voice of
 * every clip. Must not depend on the generated timings.
 */

const FEMALE = 'jo-f1'
const MALE = 'jo-m1'
/** An Egyptian voice, because it reads ج as the hard g that Bedouin speech has. */
const HARD_G = 'eg-f1'

/** Shared out by name, so that adding content never changes what is already there. */
const eitherVoice = (path: string) =>
  [...path].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 2 === 0 ? FEMALE : MALE

const madani = (path: string, text: string, speakerId = eitherVoice(path)) => ({
  path,
  text: spoken(text),
  speakerId,
  dialect: 'madani',
})

/** The letter ق by role, in the order of `seedLetters.ts`. */
const QAF_ROLES = [
  { dialect: 'madani', letter: null, speakerId: FEMALE },
  { dialect: 'druze', letter: 'ق', speakerId: MALE },
  { dialect: 'rural', letter: 'ك', speakerId: MALE },
  { dialect: 'bedouin', letter: 'ج', speakerId: HARD_G },
] as const

const QALB_SPELLINGS = { madani: 'أَلب', rural: 'كَلب', druze: 'قَلب', bedouin: 'جَلب' } as const

export const audioJobs = {
  words: lexiconSources.map(({ id, text }) => madani(wordPath(id), text, FEMALE)),
  probe: semanticProbeSources.map(({ id, text }) => madani(probeWordPath(id), text, FEMALE)),
  hvpt: [
    ...Object.keys(hvptWordIds).flatMap((word) =>
      seedHvpt.speakerIds.map((speakerId) => madani(hvptPath(word, speakerId), word, speakerId)),
    ),
    ...qalbVariants.map(({ dialect }) => ({
      path: qalbPath(dialect),
      text: QALB_SPELLINGS[dialect],
      speakerId: dialect === 'bedouin' ? HARD_G : MALE,
      dialect,
    })),
    ...dialectWords.map(({ id, heard, dialect }) => ({
      path: dialectPath(id),
      text: heard,
      speakerId: dialect === 'bedouin' ? HARD_G : MALE,
      dialect,
    })),
  ],
  patterns: [
    ...exchangeSources.flatMap(({ id, call, reply }) => [
      madani(callPath(id), call, MALE),
      madani(replyPath(id), reply, FEMALE),
    ]),
    ...patternSources.flatMap(({ id, intro, imitations }) => [
      madani(patternIntroPath(id), intro.chunks.join(' ')),
      ...imitations.map(({ sentence }, i) => madani(patternImitationPath(id, i), sentence)),
    ]),
  ],
  foundations: foundationAudioTexts.map((text) => madani(foundationAudioPath(text), text)),
  letters: letterAudioWords.map(({ word, symbolId, roleIndex }) => {
    const path = letterAudioPath(word)
    const role = symbolId === 'qaf' ? QAF_ROLES[roleIndex]! : null
    if (!role?.letter) return madani(path, word, FEMALE)
    const { dialect, letter, speakerId } = role
    return { path, text: word.replace('ق', letter), speakerId, dialect }
  }),
  passages: [
    ...dialogueSources.map(({ id, turns, voices, dialect = 'madani' }) => ({
      id,
      path: passagePath(id),
      dialect,
      phrases: turns.map(([, markup]) => spoken(phraseText(markup))),
      speakerIds: turns.map(([speaker]) => (voices[speaker] === 'f' ? FEMALE : MALE)),
    })),
    ...passageSources.map(({ id, phrases }) => {
      const speakerId = id === 'bread-or-meat' || id === 'late-doctor' ? MALE : FEMALE
      return {
        id,
        path: passagePath(id),
        dialect: 'madani',
        phrases: phrases.map(([markup]) => spoken(phraseText(markup))),
        speakerIds: phrases.map(() => speakerId),
      }
    }),
  ],
}
