/**
 * Moves the tiles round when they open with the answer, which would give it away. By how far
 * depends on the drill, and always the same way for the same drill.
 */
export function hideAnswer<
  T extends { tiles: readonly string[]; acceptedVariants: readonly (readonly string[])[]; cueL1: string },
>(drill: T): T {
  const { tiles, acceptedVariants, cueL1 } = drill
  const [model = []] = acceptedVariants
  if (!model.every((chunk, i) => tiles[i] === chunk)) return drill
  const by = 1 + (cueL1.length % (tiles.length - 1))
  return { ...drill, tiles: [...tiles.slice(by), ...tiles.slice(0, by)] }
}
