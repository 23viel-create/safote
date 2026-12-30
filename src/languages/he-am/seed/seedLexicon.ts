import { createFsrsState } from '../../../engine/fsrs'
import type { LexicalUnit } from '../../../engine/types'
import type { UnitLearningMetadata } from '../../types'
import { fidelLetter, inRow, rowOf } from '../sounds'
import { audioUrl } from './audioPaths'
import { type LexiconEntry, lexiconSources } from './lexiconSources'
import { sameSoundLetters } from './sameSound'
import { geminatesIn, heardAs, printed } from './wordForms'

export const wordPath = (id: string) => `words/${id}`

/** Nothing is presumed known, not even a word that Hebrew has as well. */
export const createSeedUnits = (): LexicalUnit[] =>
  lexiconSources.map((entry) => ({
    id: entry.id,
    pairId: 'he-am',
    text: printed(entry.marked),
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

/** The rows that a Hebrew ear mixes up, both ways. */
const LOOKALIKE_SOUNDS = [
  ['ተ', 'ጠ'], ['ከ', 'ቀ'], ['ሰ', 'ጸ'], ['ሠ', 'ጸ'], ['ቸ', 'ጨ'], ['ፈ', 'ጰ'], ['ሀ', 'አ'], ['ሐ', 'አ'],
  ['ዐ', 'ሀ'], ['ፀ', 'ሰ'], ['ኀ', 'አ'], ['ነ', 'ኘ'], ['ሸ', 'ሰ'],
] as const

const counterpart = (row: string) =>
  LOOKALIKE_SOUNDS.find(([a]) => a === row)?.[1] ?? LOOKALIKE_SOUNDS.find(([, b]) => b === row)?.[0]

const spellingsOf = (char: string) => sameSoundLetters.find((set) => set.includes(char))

/** First the letters with a twin, then those with a burst, then those of a doubtful sound. */
function interest(char: string) {
  const { row, order } = fidelLetter(char)!
  if ('ሐኀዐሠፀ'.includes(row)) return 0
  if ('ጠቀጰጨጸ'.includes(row)) return 1
  if ('ሰጸ'.includes(row)) return 2
  if (counterpart(row)) return 3
  return order === 6 ? 5 : 4
}

/** The letters to fill in, one or two of them, and never the whole of a longer word. */
export function letterSlots({ marked }: Pick<LexiconEntry, 'marked'>) {
  const text = printed(marked)
  const letters = [...text].flatMap((char, at) => (fidelLetter(char) ? [{ char, at }] : []))
  const count = Math.max(1, Math.min(MAX_SLOTS, letters.length - 1))
  const hidden = [...letters]
    .sort((a, b) => interest(a.char) - interest(b.char) || a.at - b.at)
    .slice(0, count)
    .sort((a, b) => a.at - b.at)
  const slots = new Set(hidden.map(({ at }) => at))
  return {
    slots: [...text].map((char, i) => (slots.has(i) ? '_' : char)).join(''),
    /** For every blank: its twin spelling, the sound it is taken for, and another vowel. */
    rivals: hidden.flatMap(({ char }) => {
      const { row, order } = fidelLetter(char)!
      const twins = spellingsOf(char)
      const twin = twins && [...twins].find((other) => other !== char && fidelLetter(other)!.order === order)
      const other = counterpart(row)
      return [
        twin,
        other && inRow(char, other),
        rowOf(row)[order % 7]!,
        ...(twin && other ? [] : [rowOf(row)[(order + 2) % 7]!]),
      ].filter((rival): rival is string => rival !== undefined)
    }),
  }
}

export const seedCatalog: Readonly<Record<string, UnitLearningMetadata>> = Object.fromEntries(
  lexiconSources.map((entry) => {
    const { slots, rivals } = letterSlots(entry)
    const geminateIndices = geminatesIn(entry.marked)
    return [
      entry.id,
      {
        meaningL1: entry.meaningL1,
        tipL1: entry.tipL1,
        exampleSentence: printed(entry.example),
        vowelSlots: slots,
        slotRivals: rivals,
        semanticCategories: entry.categories,
        semanticAnswer: entry.answer,
        audioUrl: audioUrl(wordPath(entry.id)),
        heard: heardAs(entry.marked),
        ...(geminateIndices.length > 0 && { geminateIndices }),
      },
    ]
  }),
)
