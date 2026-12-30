import { createFsrsState } from '../../../engine/fsrs'
import type { LexicalUnit } from '../../../engine/types'
import type { UnitLearningMetadata } from '../../types'
import { audioUrl } from './audioPaths'
import { type LexiconEntry, lexiconSources } from './lexiconSources'
import { normalizeArabic } from './wordForms'

export const wordPath = (id: string) => `words/${id}`

/** What in the word the Hebrew ear or eye is likely to get wrong, the strongest first. */
function trapOf({ text, isFalseFriend, isNumber }: LexiconEntry): string | undefined {
  if (isNumber) return 'number'
  if (isFalseFriend) return 'false_friend'
  if (/[صضطظ]/.test(text)) return 'emphatic'
  if (text.includes('ق')) return 'qaf'
  if (/[حع]/.test(text)) return 'pharyngeal'
  return undefined
}

/** Nothing is presumed known: for most learners every word here is new. */
export const createSeedUnits = (): LexicalUnit[] =>
  lexiconSources.map((entry) => ({
    id: entry.id,
    pairId: 'he-ar',
    text: entry.text,
    glossL1: entry.meaningL1,
    transferTrapTag: trapOf(entry),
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

/**
 * The letters to fill in: the ones that Hebrew speakers mix up, or else the root letters. The
 * first letter stays, so that the word can be found.
 */
function letterSlots({ text, root }: LexiconEntry): string {
  const clusters = text.match(/\P{M}\p{M}*/gu)!
  const pick = (letters: string) =>
    clusters.flatMap((cluster, i) => (letters.includes(cluster[0]!) && cluster !== ' ' ? i : []))
  const confusable = pick('صضطظحخعغقكةىذث')
  const chosen = (confusable.length > 0 ? confusable : pick(root).filter((i) => i > 0)).slice(0, 2)
  const slots = new Set(chosen.length > 0 ? chosen : [clusters.length - 1])
  // A mark on a hidden letter would give away nothing useful, so it is hidden with it.
  return clusters.map((cluster, i) => (slots.has(i) ? '_' : cluster)).join('')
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
      ...(entry.root && { rootLetters: [...normalizeArabic(entry.root)] }),
    },
  ]),
)
