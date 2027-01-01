import { createFsrsState } from '../../../engine/fsrs'
import type { LexicalUnit } from '../../../engine/types'
import type { UnitLearningMetadata } from '../../types'
import { withoutArticle } from './articles'
import { audioUrl } from './audioPaths'
import { type LexiconEntry, lexiconSources } from './lexiconSources'

export const wordPath = (id: string) => `words/${id}`

/** Nothing is presumed known, not even a word that Hebrew has as well. */
export const createSeedUnits = (): LexicalUnit[] =>
  lexiconSources.map((entry) => ({
    id: entry.id,
    pairId: 'he-it',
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
 * The letters to fill in: half of a pair, a mark, or a sound with more than one spelling. The first letter stays,
 * so that the word can be found, and so does the article.
 */
export function letterSlots({ text }: Pick<LexiconEntry, 'text'>) {
  const start = text.length - withoutArticle(text).length
  const isInside = (i: number) => i > start && /\p{L}/u.test(text[i]!)
  const tricky = [
    ...text.matchAll(/(?<=(.))\1|[àèéìòù]|(?<=[cg])h|(?<=g)n|(?<=g)li|(?<=s)c(?=[ei])|(?<=[cg])i(?=[aou])|(?<=q)u|z/giu),
  ].map(({ index }) => index)
  const slots = new Set(tricky.filter(isInside).slice(0, MAX_SLOTS))
  if (slots.size === 0) slots.add(text.length - 1)
  return [...text].map((char, i) => (slots.has(i) ? '_' : char)).join('')
}

export const seedCatalog: Readonly<Record<string, UnitLearningMetadata>> = Object.fromEntries(
  lexiconSources.map((entry) => [
    entry.id,
    {
      meaningL1: entry.meaningL1,
      tipL1: entry.tipL1,
      exampleSentence: entry.example,
      vowelSlots: letterSlots(entry),
      semanticCategories: entry.categories,
      semanticAnswer: entry.answer,
      audioUrl: audioUrl(wordPath(entry.id)),
      heard: entry.heard,
    },
  ]),
)
