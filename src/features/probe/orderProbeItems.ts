import type { SemanticProbeItem } from '../../languages'

/** Words judged on one contrast before the labels change. */
export const RUN_LENGTH = 5

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}

/**
 * Random words in short runs per contrast. The contrasts always rotate in the same order,
 * so probes of any length have a similar mix and stay comparable.
 */
export function orderProbeItems(
  items: readonly SemanticProbeItem[],
  random: () => number = Math.random,
): SemanticProbeItem[] {
  const contrastIds = [...new Set(items.map((item) => item.contrastId))]
  const pools = contrastIds.map((id) =>
    shuffle(
      items.filter((item) => item.contrastId === id),
      random,
    ),
  )
  const ordered: SemanticProbeItem[] = []
  while (pools.some((pool) => pool.length > 0)) {
    for (const pool of pools) ordered.push(...pool.splice(0, RUN_LENGTH))
  }
  return ordered
}
