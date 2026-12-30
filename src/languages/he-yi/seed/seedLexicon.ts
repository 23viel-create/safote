import { createFsrsState } from '../../../engine/fsrs'
import type { LexicalUnit } from '../../../engine/types'
import type { UnitLearningMetadata } from '../../types'
import { composeLetters } from '../letters'
import { audioUrl } from './audioPaths'
import { type LexiconEntry, lexiconSources } from './lexiconSources'
import { tokensOf } from './tokens'
import { heardAs, printed } from './wordForms'

export const wordPath = (id: string) => `words/${id}`

/** Nothing is presumed known, not even a word that Hebrew has as well. */
export const createSeedUnits = (): LexicalUnit[] =>
  lexiconSources.map((entry) => ({
    id: entry.id,
    pairId: 'he-yi',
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

/** The letters worth asking for, most telling first, with what a reader of Hebrew would put. */
const RIVALS: ReadonlyMap<string, readonly string[]> = new Map(
  (
    [
      // Vowels that Hebrew leaves out, or reads as consonants.
      ['אָ', 'אַ ו ע'], ['אַ', 'אָ ע ה'], ['ע', 'אַ י אָ'], ['ײַ', 'יי וי אַ'], ['יִ', 'י ע ײַ'], ['וּ', 'ו אָ י'],
      // Letters that only words from Hebrew have.
      ['ת', 'ס תּ ט'], ['תּ', 'ט ת ד'], ['שׂ', 'ס ש ז'], ['כּ', 'ק כ ח'], ['ח', 'כ ה ק'], ['בֿ', 'ב ו פֿ'],
      ['פֿ', 'פּ ב ו'], ['פּ', 'פֿ ב ט'],
      ['ו', 'י אָ ע'], ['י', 'ע ו יִ'], ['א', 'ע ה אַ'], ['ה', 'ע א ח'],
      // For the few words that have none of these, such as `מזל`.
      ['כ', 'ח ק ה'], ['ק', 'כּ ג ח'], ['ז', 'ס צ ש'], ['ש', 'ס צ ז'],
    ] as const
  ).map(([letter, rivals]) => [composeLetters(letter), composeLetters(rivals).split(' ')]),
)
const BY_INTEREST = [...RIVALS.keys()]

/** The letters to fill in, one or two of them, never in the article and never the whole word. */
export function letterSlots({ marked }: Pick<LexiconEntry, 'marked'>) {
  const text = printed(marked)
  const article = new RegExp(`^${composeLetters('(?:דער|די|דאָס|אַ)')} `, 'u').exec(text)?.[0].length ?? 0
  const letters = [...text].flatMap((char, at) => (at >= article && /\p{L}/u.test(char) ? [{ char, at }] : []))
  const count = Math.max(1, Math.min(MAX_SLOTS, letters.length - 1))
  const hidden = letters
    .filter(({ char }) => RIVALS.has(char))
    .sort((a, b) => BY_INTEREST.indexOf(a.char) - BY_INTEREST.indexOf(b.char) || a.at - b.at)
    .slice(0, count)
    .sort((a, b) => a.at - b.at)
  const slots = new Set(hidden.map(({ at }) => at))
  return {
    slots: [...text].map((char, i) => (slots.has(i) ? '_' : char)).join(''),
    rivals: hidden.flatMap(({ char }) => RIVALS.get(char)!),
  }
}

export const seedCatalog: Readonly<Record<string, UnitLearningMetadata>> = Object.fromEntries(
  lexiconSources.map((entry) => {
    const { slots, rivals } = letterSlots(entry)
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
        ...(tokensOf(printed(entry.marked)).some(({ ruby }) => ruby) && { isLoshnKoydesh: true }),
      },
    ]
  }),
)
