import { textGlyph } from '../../engine/letters'
import type { ScriptSystem } from '../../engine/types'
import { splitLetters } from './tileModel'

const BANK_SIZE = 8

/**
 * Letters to choose from: the ones that are missing, the ones they are mixed up with, and a
 * few others. In random order, each of them once.
 */
export function buildLetterBank(
  missing: readonly string[],
  { symbols: all }: Pick<ScriptSystem, 'symbols'>,
  random: () => number,
  /** For a script of whole characters: what the missing ones are mixed up with. */
  rivals?: readonly string[],
): string[] {
  const shuffle = <T,>(items: readonly T[]) =>
    items
      .map((item) => ({ item, rank: random() }))
      .sort((a, b) => a.rank - b.rank)
      .map(({ item }) => item)
  if (rivals) return shuffle([...new Set([...missing, ...rivals])].slice(0, BANK_SIZE))
  // A blank takes one letter, so spellings of several letters are no choice.
  const symbols = all.filter((symbol) => splitLetters(textGlyph(symbol)).length === 1)
  const confusable = missing.flatMap((letter) => {
    const symbol = symbols.find(
      (candidate) => textGlyph(candidate) === letter || candidate.variants?.includes(letter),
    )
    return symbols.filter(({ id }) => symbol?.confusableWith?.includes(id)).map(textGlyph)
  })
  const bank = new Set([
    ...missing,
    ...shuffle(confusable),
    ...shuffle(symbols.map(textGlyph)),
  ])
  return shuffle([...bank].slice(0, BANK_SIZE))
}
