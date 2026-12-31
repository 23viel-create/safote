import { createFsrsState } from '../../../engine/fsrs'
import type { LexicalUnit } from '../../../engine/types'
import type { UnitLearningMetadata } from '../../types'
import { type Block, blockOf, isSyllable, joinBlock } from '../sounds'
import { audioUrl } from './audioPaths'
import { type LexiconEntry, lexiconSources } from './lexiconSources'

export const wordPath = (id: string) => `words/${id}`

/** Nothing is presumed known. */
export const createSeedUnits = (): LexicalUnit[] =>
  lexiconSources.map((entry) => ({
    id: entry.id,
    pairId: 'he-ko',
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

/** Letters that a Hebrew ear or eye takes for one another, the likeliest first. */
const ONSET_RIVALS: Readonly<Record<string, string>> = {
  ㄱ: 'ㄲㅋ', ㄲ: 'ㄱㅋ', ㅋ: 'ㄱㄲ', ㄷ: 'ㄸㅌ', ㄸ: 'ㄷㅌ', ㅌ: 'ㄷㄸ', ㅂ: 'ㅃㅍ', ㅃ: 'ㅂㅍ', ㅍ: 'ㅂㅃ',
  ㅈ: 'ㅉㅊ', ㅉ: 'ㅈㅊ', ㅊ: 'ㅈㅉ', ㅅ: 'ㅆㅈ', ㅆ: 'ㅅㅉ', ㄴ: 'ㄹㅁ', ㄹ: 'ㄴㄷ', ㅁ: 'ㄴㅂ', ㅇ: 'ㅎ', ㅎ: 'ㅇㅋ',
}
const VOWEL_RIVALS: Readonly<Record<string, string>> = {
  ㅓ: 'ㅗㅏ', ㅗ: 'ㅓㅜ', ㅡ: 'ㅜㅓ', ㅜ: 'ㅡㅗ', ㅕ: 'ㅛㅑ', ㅛ: 'ㅕㅠ', ㅠ: 'ㅛㅡ', ㅐ: 'ㅔㅏ', ㅔ: 'ㅐㅓ', ㅏ: 'ㅓㅑ',
  ㅑ: 'ㅕㅏ', ㅣ: 'ㅡㅢ', ㅢ: 'ㅣㅡ', ㅘ: 'ㅝㅗ', ㅝ: 'ㅘㅓ', ㅚ: 'ㅙㅗ', ㅙ: 'ㅚㅐ', ㅞ: 'ㅚㅙ', ㅟ: 'ㅢㅜ', ㅖ: 'ㅔㅕ', ㅒ: 'ㅐㅖ',
}
const CODA_RIVALS: Readonly<Record<string, string>> = {
  ㄱ: 'ㅋㅇ', ㄲ: 'ㄱㅋ', ㅋ: 'ㄱㄲ', ㄴ: 'ㅇㅁ', ㅁ: 'ㄴㅇ', ㅇ: 'ㄴㅁ', ㄷ: 'ㅅㅌ', ㅅ: 'ㅈㄷ', ㅆ: 'ㅅㄷ', ㅈ: 'ㅅㅊ',
  ㅊ: 'ㅅㅈ', ㅌ: 'ㅅㄷ', ㅂ: 'ㅍㅁ', ㅍ: 'ㅂㅁ', ㅎ: 'ㅅㄷ', ㄹ: 'ㄴㄷ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄱㄹ', ㅄ: 'ㅂㅅ', ㅀ: 'ㄹㅎ', ㄼ: 'ㄹㅂ',
}

/** Which part of a block is the one to miss. */
type Part = keyof Block

const swap = (block: Block, part: Part, rivals: Readonly<Record<string, string>>) =>
  [...(rivals[block[part]] ?? '')].map((letter) => joinBlock({ ...block, [part]: letter }))

/** Three other blocks, one letter away: the hard part first, then the rest. */
export function rivalsOf(sign: string, hardPart: Part): string[] {
  const block = blockOf(sign)
  const all: Record<Part, string[]> = {
    onset: swap(block, 'onset', ONSET_RIVALS),
    vowel: swap(block, 'vowel', VOWEL_RIVALS),
    coda: swap(block, 'coda', CODA_RIVALS),
  }
  const others = (['vowel', 'onset', 'coda'] as const).filter((part) => part !== hardPart)
  return [...new Set([...all[hardPart], ...others.map((part) => all[part][0] ?? ''), ...all.vowel])]
    .filter((other) => other !== '' && other !== sign)
    .slice(0, 3)
}

/** What is hard in a block, by weight: a cluster, a tense or aspirated letter, loose lips, an ending that closes. */
const HARD: readonly (readonly [Part, string])[] = [
  ['coda', 'ㄵㄶㄺㅄㅀㄼ'],
  ['coda', 'ㅊㅋㅌㅍㄲㅎㅅㅈ'],
  ['onset', 'ㄲㄸㅃㅆㅉㅋㅌㅍㅊ'],
  ['vowel', 'ㅓㅡㅕㅝㅐㅔㅚㅙㅢ'],
  ['coda', 'ㄱㄷㅂㅇㅁㄴㄹ'],
]

/** The blank is the block that hides the most: never a space. */
export function blockSlots({ text }: Pick<LexiconEntry, 'text'>) {
  const signs = [...text]
  let slot = signs.findIndex(isSyllable)
  let hardPart: Part = 'onset'
  for (const [part, letters] of HARD) {
    const at = signs.findIndex((sign) => {
      const letter = isSyllable(sign) ? blockOf(sign)[part] : ''
      return letter !== '' && letters.includes(letter)
    })
    if (at === -1) continue
    slot = at
    hardPart = part
    break
  }
  return {
    slots: signs.map((sign, i) => (i === slot ? '_' : sign)).join(''),
    rivals: rivalsOf(signs[slot]!, hardPart),
  }
}

export const seedCatalog: Readonly<Record<string, UnitLearningMetadata>> = Object.fromEntries(
  lexiconSources.map((entry) => {
    const { slots, rivals } = blockSlots(entry)
    return [
      entry.id,
      {
        meaningL1: entry.meaningL1,
        tipL1: entry.tipL1,
        exampleSentence: entry.example,
        vowelSlots: slots,
        semanticCategories: entry.categories,
        semanticAnswer: entry.answer,
        audioUrl: audioUrl(wordPath(entry.id)),
        heard: entry.heard,
        slotRivals: rivals,
      },
    ]
  }),
)
