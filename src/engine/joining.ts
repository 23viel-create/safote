import type { ScriptSystem } from './types'

/** Invisible, and makes the letter beside it take its connected shape. */
const JOINER = '\u200d'

/** Stands for a letter that is not there yet. Its neighbours are shaped as if it joined them. */
export const BLANK = '_'

/**
 * Prepares neighbouring parts of one word to be shown apart, as when a letter stands in a box
 * of its own. In a connected script each part keeps the shape it has in the whole word; in any
 * other script nothing changes.
 */
export function joinParts(
  parts: readonly string[],
  { nonJoiningLetters }: Pick<ScriptSystem, 'nonJoiningLetters'>,
): string[] {
  if (nonJoiningLetters === undefined) return [...parts]
  const joinsNext = (index: number) => {
    const last = parts[index]?.match(/([\p{L}_])\p{M}*$/u)?.[1]
    const next = parts[index + 1]
    return (
      last !== undefined &&
      next !== undefined &&
      /^[\p{L}_]/u.test(next) &&
      !nonJoiningLetters.includes(last)
    )
  }
  return parts.map(
    (part, i) => `${joinsNext(i - 1) ? JOINER : ''}${part}${joinsNext(i) ? JOINER : ''}`,
  )
}
