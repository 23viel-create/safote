import type { TextToken } from '../../engine/types'
import { pinyinOf, spokenWords } from './sounds'
import { lexiconSources } from './seed/lexiconSources'
import { wordTable } from './seed/wordTable'

/**
 * Chinese is written without spaces, so words are found with the pack's own list: of all ways
 * to split a run of characters, the one with the fewest words. Sources that mark their words
 * with spaces are compared with it in the tests.
 */

const unitIdByWord = new Map(lexiconSources.map(({ id, text }) => [text, id]))

const MAX_WORD_LENGTH = Math.max(...[...wordTable.keys()].map(({ length }) => length))
/** A character that is not in the list costs more than any word, so it is the last resort. */
const UNKNOWN_COST = 10

const HAN_RUN = /\p{Script=Han}+/uy
/** A run in other letters, with its marks and inner hyphens, or a number such as `1,500.50`. */
const OTHER_WORD =
  /\d+(?:[.,:]\d+)*|(?:(?!\p{Script=Han})[\p{L}\p{M}\p{N}])+(?:['’-](?:(?!\p{Script=Han})[\p{L}\p{M}\p{N}])+)*/uy

/** Splits a run of characters. Of two ways that are as short, the longer words come first. */
function splitRun(run: string): string[] {
  const best: { cost: number; from: number }[] = [{ cost: 0, from: 0 }]
  for (let end = 1; end <= run.length; end++) {
    let choice = { cost: Infinity, from: end - 1 }
    for (let from = Math.max(0, end - MAX_WORD_LENGTH); from < end; from++) {
      const isKnown = wordTable.has(run.slice(from, end))
      if (!isKnown && end - from > 1) continue
      const cost = best[from]!.cost + (isKnown ? 1 : UNKNOWN_COST)
      if (cost <= choice.cost) choice = { cost, from }
    }
    best.push(choice)
  }
  const words: string[] = []
  for (let end = run.length; end > 0; end = best[end]!.from) {
    words.unshift(run.slice(best[end]!.from, end))
  }
  return words
}

interface Piece {
  text: string
  isWord: boolean
}

/** Everything in the text, in order: words, and one piece for each other character. */
function piecesOf(text: string): Piece[] {
  const pieces: Piece[] = []
  let at = 0
  while (at < text.length) {
    HAN_RUN.lastIndex = OTHER_WORD.lastIndex = at
    const run = HAN_RUN.exec(text)?.[0]
    const other = run ? undefined : OTHER_WORD.exec(text)?.[0]
    if (run) pieces.push(...splitRun(run).map((word) => ({ text: word, isWord: true })))
    else pieces.push({ text: other ?? text[at]!, isWord: other !== undefined })
    at += (run ?? other ?? text[at]!).length
  }
  return pieces
}

export const tokenizeChinese = (text: string): string[] =>
  piecesOf(text).flatMap(({ text: word, isWord }) => (isWord ? [word] : []))

/** Words that are said in one breath, up to the next mark: tones change across them. */
export function breathsOf(text: string) {
  const breaths: { index: number; surface: string; numbered: string }[][] = [[]]
  piecesOf(text).forEach(({ text: surface, isWord }, index) => {
    const entry = wordTable.get(surface)
    if (entry) breaths.at(-1)!.push({ index, surface, numbered: entry.numbered })
    else if (!isWord && surface !== ' ' && surface !== '“' && surface !== '”') breaths.push([])
  })
  return breaths.filter(({ length }) => length > 0)
}

/** The words of a text and everything between them, with pinyin, unit and how each is said here. */
export function tokensOf(text: string): TextToken[] {
  const spoken = new Map(
    breathsOf(text).flatMap((breath) => {
      const said = spokenWords(breath)
      return breath.map(({ index }, i) => [index, said[i]!] as const)
    }),
  )
  return piecesOf(text).map(({ text: surface }, i) => {
    const entry = wordTable.get(surface)
    if (!entry) return { surface }
    const ruby = pinyinOf(entry.numbered)
    const unitId = unitIdByWord.get(surface)
    return {
      surface,
      ruby,
      ...(unitId && { unitId }),
      ...(spoken.get(i) !== ruby && { spoken: spoken.get(i)! }),
    }
  })
}
