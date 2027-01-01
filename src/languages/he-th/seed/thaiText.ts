import type { SpokenForm } from '../../../engine/types'
import { type SaidWord, heardText } from '../sounds'
import { wordTable } from './wordTable'

/**
 * Sources have a space between words, which is never displayed, and `/` where the page has one.
 * `ครับ=คับ` is written the first way and said the second.
 */

const pieces = (source: string) => source.trim().split(/ +/).filter(Boolean)

/** As it is printed: no space between words, and one where the source has `/`. */
export const print = (source: string): string =>
  pieces(source)
    .map((piece) => (piece === '/' ? ' ' : piece.split('=')[0]!))
    .join('')

/** What stands around a word: quotation marks, brackets of a frame, the blank of a drill. */
const MARKS = /[“”[\]_…?!,]/g

const saidWord = (piece: string): SaidWord | null => {
  const [surface, form] = piece.replace(MARKS, '').split('=') as [string, string | undefined]
  if (surface === '') return null
  const entry = wordTable.get(form ?? surface)
  if (!entry) throw new Error(`"${form ?? surface}" is not in the word table`)
  const said = form ?? entry.said
  return { surface, reading: entry.reading, ...(said && { said }) }
}

/** The words between two spaces of the page. */
function breathsOf(source: string): SaidWord[][] {
  const breaths: SaidWord[][] = [[]]
  for (const piece of pieces(source)) {
    if (piece === '/') breaths.push([])
    else breaths.at(-1)!.push(...[saidWord(piece) ?? []].flat())
  }
  return breaths.filter(({ length }) => length > 0)
}

/** What the voices get: the forms of everyday speech, written as people write them. */
export const voiced = (source: string): string =>
  pieces(source)
    .map((piece) => {
      if (piece === '/') return ' '
      const word = saidWord(piece)
      const { said } = word ?? {}
      return said ? piece.split('=')[0]!.replace(word!.surface, said) : piece
    })
    .join('')

/** How a source is said. `undefined` when there is no word in it. */
export function heardIn(source: string): SpokenForm | undefined {
  const breaths = breathsOf(source)
  return breaths.length > 0 ? heardText(breaths) : undefined
}

/** ASCII name of a clip: its syllables as they sound. */
export const readingIn = (source: string): string =>
  breathsOf(source).flat().map(({ reading }) => reading).join('-')
