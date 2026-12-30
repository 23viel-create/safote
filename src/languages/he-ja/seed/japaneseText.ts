import type { SpokenForm } from '../../../engine/types'
import { breathsOf } from '../segmenter'
import { heardOf, heardWord } from '../sounds'

/** Japanese letters, their marks, and the signs that frames and examples put among them. */
const JOINS = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々〜，。、？！：；「」『』…[\]_]/u

/** A source with spaces between its words, as it is printed: without them. */
export const print = (source: string): string =>
  source.replace(/ /g, (space, at: number) =>
    JOINS.test(source[at - 1] ?? '') && JOINS.test(source[at + 1] ?? '') ? '' : space,
  )

/** How a printed text is said. A word that stands alone comes with its melody. */
export function heardIn(text: string): SpokenForm | undefined {
  const breaths = breathsOf(text)
  const [first, ...others] = breaths.flat()
  if (!first) return undefined
  return others.length === 0 ? heardWord(first.reading) : heardOf(breaths)
}
