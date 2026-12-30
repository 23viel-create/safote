/** A steady number for a text: the same tiles always lie in the same order. */
const checksum = (text: string) => [...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7)

/**
 * Tiles in a fixed order that says nothing about the answer. With two or three choices, a rule
 * such as "never first" would soon be noticed, so any place is possible.
 */
export const mixTiles = <T extends { tiles: readonly string[]; cueL1: string; frame: string }>(item: T): T => {
  const seed = checksum(item.cueL1 + item.frame)
  const tiles = [...item.tiles].sort((a, b) => checksum(a + seed) - checksum(b + seed))
  return { ...item, tiles }
}
