import type { TextToken } from '../../engine/types'
import { lexiconSources } from './seed/lexiconSources'
import { isAttached, wordTable } from './seed/wordTable'
import { type SpokenWord, plainKana, rubyPartsOf, toHiragana } from './sounds'

/**
 * Japanese is written without spaces, so words are found with the pack's own list: of all ways
 * to split a run of characters, the one with the fewest words. Sources that mark their words
 * with spaces are compared with it in the tests.
 */

const unitIdByWord = new Map(lexiconSources.map(({ id, text }) => [text, id]))

const MAX_WORD_LENGTH = Math.max(...[...wordTable.keys()].map(({ length }) => length))
/** A character that is not in the list costs more than any word, so it is the last resort. */
const UNKNOWN_COST = 10

const JAPANESE = '\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}ー々'
const JAPANESE_RUN = new RegExp(`[${JAPANESE}]+`, 'uy')
/** A run in other letters, with its marks and inner hyphens, or a number such as `1,500.50`. */
const OTHER_WORD = new RegExp(
  `\\d+(?:[.,:]\\d+)*|(?:(?![${JAPANESE}])[\\p{L}\\p{M}\\p{N}])+(?:['’-](?:(?![${JAPANESE}])[\\p{L}\\p{M}\\p{N}])+)*`,
  'uy',
)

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
    JAPANESE_RUN.lastIndex = OTHER_WORD.lastIndex = at
    const run = JAPANESE_RUN.exec(text)?.[0]
    const other = run ? undefined : OTHER_WORD.exec(text)?.[0]
    if (run) pieces.push(...splitRun(run).map((word) => ({ text: word, isWord: true })))
    else pieces.push({ text: other ?? text[at]!, isWord: other !== undefined })
    at += (run ?? other ?? text[at]!).length
  }
  return pieces
}

export const tokenizeJapanese = (text: string): string[] =>
  piecesOf(text).flatMap(({ text: word, isWord }) => (isWord ? [word] : []))

/** The core word that a form belongs to, or the word itself. */
export const lemmaOf = (word: string): string => wordTable.get(word)?.unitText ?? word

/** `何` is `なん` before `です` and the like. */
const readingOf = (word: string, next: string | undefined) =>
  word === '何' && next && /^[でとの]/.test(next) ? "な'ん" : wordTable.get(word)?.reading

/** Polite beginnings, which are said as part of the word after them. */
const PREFIXES = new Set(['お', 'ご'])

/** Words that are said in one breath, up to the next mark. */
export function breathsOf(text: string) {
  const breaths: (SpokenWord & { index: number; surface: string })[][] = [[]]
  const pieces = piecesOf(text)
  pieces.forEach(({ text: surface, isWord }, index) => {
    const reading = readingOf(surface, pieces[index + 1]?.text)
    if (reading !== undefined) {
      const isFirst = breaths.at(-1)!.length === 0
      const isJoined = isAttached(surface) || PREFIXES.has(breaths.at(-1)!.at(-1)?.surface ?? '')
      breaths.at(-1)!.push({ index, surface, reading, isAttached: isJoined && !isFirst })
    } else if (!isWord && !' 「」『』'.includes(surface)) breaths.push([])
  })
  return breaths.filter(({ length }) => length > 0)
}

/**
 * The words of a text and everything between them. Only words with kanji carry a reading, and it
 * stands above the kanji alone.
 */
export function tokensOf(text: string): TextToken[] {
  const pieces = piecesOf(text)
  return pieces.map(({ text: surface }, i) => {
    const reading = readingOf(surface, pieces[i + 1]?.text)
    if (reading === undefined) return { surface }
    const unitId = unitIdByWord.get(lemmaOf(surface))
    const parts = rubyPartsOf(surface, reading)
    return {
      surface,
      ...(parts && { ruby: toHiragana(plainKana(reading)) }),
      ...(parts && parts.length > 1 && { rubyParts: parts }),
      ...(unitId && { unitId }),
    }
  })
}
