import { foundationAudioPath, foundationAudioTexts, withoutLinks } from './foundationSources'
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
import { hvptPath, seedHvpt } from './seedHvpt'
import { letterAudioPath, letterAudioWords } from './seedLetters'
import { wordPath } from './seedLexicon'
import { passagePath } from './seedPassages'
import { probeWordPath, semanticProbeSources } from './seedProbes'

/**
 * Everything `scripts/generate-seed-audio.py --pack he-fr` has to produce, with the voice of
 * every clip. Where a text has a spoken form, the voice reads that one, so that the note about
 * what is heard is true. Must not depend on the generated timings.
 */

const FEMALE = 'fr-f1'
const MALE = 'fr-m1'

/** Shared out by name, so that adding content never changes what is already there. */
const eitherVoice = (path: string) =>
  [...path].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 2 === 0 ? FEMALE : MALE

/** Texts that the voices read wrongly, and what makes them read it right. Never displayed. */
const RESPELLED: readonly (readonly [string, string])[] = [
  // Read letter by letter otherwise.
  ["c't-à-dire", 'stadire'],
  ["quat' ", 'quatte '],
]

/** What a voice is given to read. */
const spoken = (text: string) =>
  RESPELLED.reduce((result, [word, sound]) => result.replaceAll(word, sound), withoutLinks(text))

const clip = (path: string, text: string, speakerId = eitherVoice(path)) => ({
  path,
  text: spoken(text),
  speakerId,
  dialect: 'standard',
})

export const audioJobs = {
  words: lexiconSources.map(({ id, heard }) => clip(wordPath(id), heard.spoken)),
  probe: semanticProbeSources.map(({ id, text }) => clip(probeWordPath(id), text, FEMALE)),
  // Some words are in two pairs.
  hvpt: [
    ...new Map(
      seedHvpt.pairs
        .flatMap(({ words, speakerIds = seedHvpt.speakerIds }) =>
          words.flatMap((word) =>
            speakerIds.map((speakerId) => clip(hvptPath(word, speakerId), word, speakerId)),
          ),
        )
        .map((job) => [job.path, job] as const),
    ).values(),
  ],
  patterns: [
    ...exchangeSources.flatMap(({ id, call, callHeard, reply, replyHeard }) => [
      clip(callPath(id), callHeard?.[0] ?? call, MALE),
      clip(replyPath(id), replyHeard?.[0] ?? reply, FEMALE),
    ]),
    ...patternSources.flatMap(({ id, intro, imitations }) => [
      clip(patternIntroPath(id), intro.heard?.spoken ?? intro.chunks.join(' ')),
      ...imitations.map(({ sentence, heard }, i) =>
        clip(patternImitationPath(id, i), heard?.spoken ?? sentence),
      ),
    ]),
  ],
  foundations: foundationAudioTexts.map((text) => clip(foundationAudioPath(text), text)),
  letters: letterAudioWords.map((word) => clip(letterAudioPath(word), word)),
  passages: passageSources.map(({ id, speakerId }) => ({
    id,
    path: passagePath(id),
    dialect: 'standard',
    phrases: phrasesOf(id).map(({ text, heard }) => spoken(heard?.spoken ?? text)),
    speakerIds: phrasesOf(id).map(() => speakerId),
  })),
}
