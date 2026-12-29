import { textGlyph } from '../../engine/letters'
import type { ScriptSystem } from '../../engine/types'

const BANK_SIZE = 8

/**
 * Letters to choose from: the ones that are missing, the ones they are mixed up with, and a
 * few others. In random order, each of them once.
 */
export function buildLetterBank(
  missing: readonly string[],
  { symbols }: Pick<ScriptSystem, 'symbols'>,
  random: () => number,
): string[] {
  const shuffle = <T,>(items: readonly T[]) =>
    items
      .map((item) => ({ item, rank: random() }))
      .sort((a, b) => a.rank - b.rank)
      .map(({ item }) => item)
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
