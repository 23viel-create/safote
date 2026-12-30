import type { SpokenForm } from '../../../engine/types'
import { heardOf } from '../sounds'
import { firstRows, numberRows } from './lexiconRowsFirst'
import { secondRows, thirdRows } from './lexiconRowsAdvanced'

export const trapTags = [
  'tone_pair',
  'sandhi',
  'pinyin_trap',
  'number',
  'classifier',
  'no_copula',
  'word_order',
  'aspect',
  'result',
  'compound',
  'look_alike',
  'social_formula',
  'address',
  'discourse',
] as const
export type TrapTag = (typeof trapTags)[number]

/** The words of the he-zh pack. A noun comes with the word it is counted with. */
export interface LexiconEntry {
  id: string
  text: string
  /** Tones as digits, see `sounds.ts`. */
  numbered: string
  heard: SpokenForm
  trap: TrapTag
  meaningL1: string
  /** What the word or its character is made of. */
  partsL1?: string
  /** `一 个 人`: with a space between words, as in `example`. */
  counted?: string
  tipL1: string
  example: string
  categories: readonly [string, string]
  answer: 0 | 1
  tier: 1 | 2 | 3
}

const HAS_HEBREW = /[א-ת]/

/**
 * `חשמל+מוח` for a word of as many characters becomes `{电} חשמל + {脑} מוח`. Parts that name
 * their own characters, as `讠 דיבור+青 צליל {qīng}`, only get the braces.
 */
export function describeParts(text: string, source: string): string {
  const parts = source.split('+')
  const isPlain = parts.every((part) => HAS_HEBREW.test(part) && !/\p{Script=Han}/u.test(part))
  if (isPlain && parts.length !== text.length) {
    throw new Error(`"${text}" has ${text.length} characters and ${parts.length} parts`)
  }
  return parts
    .map((part, i) => (isPlain ? `{${text[i]}} ${part}` : part.replace(/^(\p{Script=Han}|\p{M}|[\u2e80-\u2fdf])/u, '{$1}')))
    .join(' + ')
}

/**
 * `text | pinyin | trap | meaning | parts | counted | tip | example | category/category | which`.
 * After the pinyin, `@name` keeps apart two words that sound the same.
 */
function readRows(source: string, tier: 1 | 2 | 3): LexiconEntry[] {
  return source
    .trim()
    .split('\n')
    .map((row) => {
      const cells = row.split('|').map((cell) => cell.trim())
      if (cells.length !== 10) throw new Error(`Row "${cells[0]}" has ${cells.length} cells`)
      const [text, sound, trap, meaningL1, parts, counted, tipL1, example, categories, answer] =
        cells as [string, string, string, string, string, string, string, string, string, string]
      const [numbered, suffix] = sound.split('@') as [string, string | undefined]
      return {
        id: [numbered.replaceAll('_', '-'), suffix].filter(Boolean).join('-'),
        text,
        numbered,
        heard: heardOf([[{ surface: text, numbered }]]),
        trap: trap as TrapTag,
        meaningL1,
        ...(parts && { partsL1: describeParts(text, parts) }),
        ...(counted && { counted }),
        tipL1,
        example,
        categories: categories.split('/') as [string, string],
        answer: Number(answer) as 0 | 1,
        tier,
      }
    })
}

export const lexiconSources: readonly LexiconEntry[] = [
  ...readRows(firstRows, 1),
  ...readRows(numberRows, 1),
  ...readRows(secondRows, 2),
  ...readRows(thirdRows, 3),
]

