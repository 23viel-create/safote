import { createFsrsState } from '../../../engine/fsrs'
import type { LexicalUnit } from '../../../engine/types'
import type { UnitLearningMetadata } from '../../types'
import { plain } from '../tuldik'
import { partsOfWord } from '../explain'
import { audioUrl } from './audioPaths'
import { type LexiconEntry, lexiconSources } from './lexiconSources'

export const wordPath = (id: string) => `words/${id}`

/** Nothing is presumed known, not even a word that Hebrew has as well. */
export const createSeedUnits = (): LexicalUnit[] =>
  lexiconSources.map((entry) => ({
    id: entry.id,
    pairId: 'he-tl',
    text: entry.text,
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
 * The letters to fill in: a sound that Hebrew spells or says otherwise, or else a vowel. The first
 * letter stays, so that the word can be found.
 */
export function letterSlots({ text }: Pick<LexiconEntry, 'text'>) {
  const isInside = (i: number) => i > 0 && /[a-z]/i.test(text[i]!)
  const tricky = [...text.matchAll(/(?<=n)g|(?<=t)s|w|y|h|(?<=[aeiou])[aeiou]/gi)].map(({ index }) => index)
  const vowels = [...text.matchAll(/[aeiou]/gi)].map(({ index }) => index).reverse()
  const slots = new Set([...tricky, ...vowels].filter(isInside).slice(0, MAX_SLOTS))
  if (slots.size === 0) slots.add(text.length - 1)
  return [...text].map((char, i) => (slots.has(i) ? '_' : char)).join('')
}

export const seedCatalog: Readonly<Record<string, UnitLearningMetadata>> = Object.fromEntries(
  lexiconSources.map((entry) => {
    const partsL1 = partsOfWord(entry.text)
    return [
      entry.id,
      {
        meaningL1: entry.meaningL1,
        tipL1: entry.tipL1,
        exampleSentence: plain(entry.example),
        vowelSlots: letterSlots(entry),
        semanticCategories: entry.categories,
        semanticAnswer: entry.answer,
        audioUrl: audioUrl(wordPath(entry.id)),
        heard: entry.heard,
        ...(partsL1 && { partsL1 }),
      },
    ]
  }),
)
