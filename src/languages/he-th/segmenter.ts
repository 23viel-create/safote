import type { TextToken } from '../../engine/types'
import { lexiconSources } from './seed/lexiconSources'
import { wordTable } from './seed/wordTable'

/**
 * Thai is written without spaces between words, so they are found with the pack's own list: of all
 * ways to split a run of letters, the one with the fewest words. Sources that mark their words
 * with spaces are compared with it in the tests.
 */

const unitIdByWord = new Map(lexiconSources.map(({ id, text }) => [text, id]))

const MAX_WORD_LENGTH = Math.max(...[...wordTable.keys()].map(({ length }) => length))
/** A letter that belongs to no known word costs more than any word, so it is the last resort. */
const UNKNOWN_COST = 10

const THAI_RUN = /\p{Script=Thai}+/uy
/** A run in other letters, or a number such as `1,500.50` and `8:30`. */
const OTHER_WORD =
  /\d+(?:[.,:]\d+)*|(?:(?!\p{Script=Thai})[\p{L}\p{M}\p{N}])+(?:['’-](?:(?!\p{Script=Thai})[\p{L}\p{M}\p{N}])+)*/uy

/** Splits a run of letters. Letters in a row that no word explains stay together. */
function splitRun(run: string): string[] {
  const best: { cost: number; from: number; isKnown: boolean }[] = [{ cost: 0, from: 0, isKnown: true }]
  for (let end = 1; end <= run.length; end++) {
    let choice = { cost: Infinity, from: end - 1, isKnown: false }
    for (let from = Math.max(0, end - MAX_WORD_LENGTH); from < end; from++) {
      const isKnown = wordTable.has(run.slice(from, end))
      if (!isKnown && end - from > 1) continue
      const cost = best[from]!.cost + (isKnown ? 1 : UNKNOWN_COST)
      if (cost <= choice.cost) choice = { cost, from, isKnown }
    }
    best.push(choice)
  }
  const words: string[] = []
  let wasUnknown = false
  for (let end = run.length; end > 0; end = best[end]!.from) {
    const { from, isKnown } = best[end]!
    const word = run.slice(from, end)
    if (!isKnown && wasUnknown) words[0] = word + words[0]
    else words.unshift(word)
    wasUnknown = !isKnown
  }
  return words
}

/** Everything in the text, in order: words, and one piece for each other character. */
function piecesOf(text: string): { text: string; isWord: boolean }[] {
  const pieces: { text: string; isWord: boolean }[] = []
  let at = 0
  while (at < text.length) {
    THAI_RUN.lastIndex = OTHER_WORD.lastIndex = at
    const run = THAI_RUN.exec(text)?.[0]
    const other = run ? undefined : OTHER_WORD.exec(text)?.[0]
    if (run) pieces.push(...splitRun(run).map((word) => ({ text: word, isWord: true })))
    else pieces.push({ text: other ?? text[at]!, isWord: other !== undefined })
    at += (run ?? other ?? text[at]!).length
  }
  return pieces
}

export const tokenizeThai = (text: string): string[] =>
  piecesOf(text).flatMap(({ text: word, isWord }) => (isWord ? [word] : []))

/** The words of a text and everything between them, each with its unit. */
export const tokensOf = (text: string): TextToken[] =>
  piecesOf(text).map(({ text: surface }) => {
    const unitId = unitIdByWord.get(surface)
    return { surface, ...(unitId && { unitId }) }
  })

/**
 * Every sign that a Thai reader sees counts as one character: letters, vowels above and below, and
 * tone signs, as in the research that the speeds come from. Spaces and punctuation do not.
 */
export const countSigns = (text: string): number => text.match(/[\p{L}\p{M}\p{N}]/gu)?.length ?? 0
