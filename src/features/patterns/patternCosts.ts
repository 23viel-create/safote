import type { SentencePatternItem } from '../../languages'

/** An exchange takes seconds, so a few of them fill the time of one sentence pattern. */
const EXCHANGE_COST = 1 / 3

export const patternCostsOf = (
  items: readonly Pick<SentencePatternItem, 'id' | 'exchange'>[],
): Record<string, number> =>
  Object.fromEntries(items.flatMap(({ id, exchange }) => (exchange ? [[id, EXCHANGE_COST]] : [])))
