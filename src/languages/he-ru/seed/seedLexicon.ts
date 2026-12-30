import { numberClips, numberWords } from './numberSources'
import { hvptPath } from './seedHvpt'
import { createFsrsState } from '../../../engine/fsrs'
import { STRESS_MARK, hasStressMark } from '../../../engine/stress'
import type { LexicalUnit } from '../../../engine/types'
import type { UnitLearningMetadata } from '../../types'
import { audioUrl } from './audioPaths'
import { type LexiconEntry, lexiconSources, plainText } from './lexiconSources'

const shared = numberClips(hvptPath)
const numberPaths = new Map(numberWords.map(({ id, stressed }) => [id, shared.get(stressed)!]))

/** A few numbers share the recording of the ear training. */
export const wordPath = (id: string) => numberPaths.get(id) ?? `words/${id}`

/** Nothing is presumed known: even a word from Hebrew is new in these letters. */
export const createSeedUnits = (): LexicalUnit[] =>
  lexiconSources.map((entry) => ({
    id: entry.id,
    pairId: 'he-ru',
    text: plainText(entry),
    glossL1: entry.meaningL1,
    transferTrapTag: entry.trap,
    introducedAtIso: null,
    fsrs: createFsrsState(),
    recentRtMs: [],
    recentOutcomes: [],
    meanRtMs: null,
    cvrt: null,
    stage: 'target_i_plus_1',
    tier: entry.tier,
    firstAutomatedIso: null,
  }))

const MAX_SLOTS = 2

/**
 * The letters to fill in: those that do not sound the way they are written, or else those that
 * look like Latin ones. The first letter stays, so that the word can be found.
 */
export function letterSlots(stressed: string): string {
  const clusters = stressed.match(/\P{M}\p{M}*/gu)!
  const isMarked = hasStressMark(stressed)
  const where = (test: (letter: string, index: number) => boolean) =>
    clusters.flatMap((cluster, i) => (i > 0 && cluster !== ' ' && test(cluster, i) ? [i] : []))
  const isAtEnd = (i: number) => clusters[i + 1] === undefined || clusters[i + 1] === ' '
  // Unstressed vowels, signs without a sound, and voiced letters that end a word.
  const unlikeSound = where(
    (letter, i) =>
      letter === 'ь' ||
      (isMarked && 'оея'.includes(letter)) ||
      ('бвгджз'.includes(letter) && isAtEnd(i)),
  )
  const misleading = where((letter) => 'внрсухтпидг'.includes(letter.replace(STRESS_MARK, '')))
  const chosen = [...unlikeSound, ...misleading].slice(0, MAX_SLOTS)
  const slots = new Set(chosen.length > 0 ? chosen : [clusters.length - 1])
  return clusters.map((cluster, i) => (slots.has(i) ? '_' : cluster)).join('')
}

export const seedCatalog: Readonly<Record<string, UnitLearningMetadata>> = Object.fromEntries(
  lexiconSources.map((entry: LexiconEntry) => [
    entry.id,
    {
      meaningL1: entry.meaningL1,
      tipL1: entry.tipL1,
      exampleSentence: entry.example,
      vowelSlots: letterSlots(entry.stressed),
      semanticCategories: entry.categories,
      semanticAnswer: entry.answer,
      audioUrl: audioUrl(wordPath(entry.id)),
      stressedForm: entry.stressed,
    },
  ]),
)
