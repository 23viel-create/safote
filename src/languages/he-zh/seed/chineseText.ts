import type { SpokenForm } from '../../../engine/types'
import { breathsOf } from '../segmenter'
import { heardOf } from '../sounds'

/** Characters, their marks, and the signs that frames and examples put among them. */
const JOINS = /[\p{Script=Han}\u2e80-\u2fdf，。？！：；、“”…[\]_]/u

/** A source with spaces between its words, as it is printed: without them. */
export const print = (source: string): string =>
  source.replace(/ /g, (space, at: number) =>
    JOINS.test(source[at - 1] ?? '') && JOINS.test(source[at + 1] ?? '') ? '' : space,
  )

/** How a printed text is said, with its tone changes. `undefined` when nothing in it is known. */
export function heardIn(text: string): SpokenForm | undefined {
  const breaths = breathsOf(text)
  return breaths.length > 0 ? heardOf(breaths) : undefined
}
