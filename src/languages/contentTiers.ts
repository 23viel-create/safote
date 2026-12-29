import type { ContentTier, SeedPack } from './types'

/** Tier 1 serves stages 1-4, tier 2 stages 5-8 and tier 3 stages 9-12. */
export const tierOfStage = (stage: number): ContentTier => (stage <= 4 ? 1 : stage <= 8 ? 2 : 3)

const asTier = (tier = 1): ContentTier => (tier <= 1 ? 1 : tier === 2 ? 2 : 3)

/**
 * The tier of every clip that belongs to words, patterns and passages. Everything else, such as
 * letters, sounds and foundation cards, is needed from the start and counts as tier 1. A clip
 * that serves two items gets the earlier tier.
 */
export function audioTiers(seed: SeedPack): ReadonlyMap<string, ContentTier> {
  const tiers = new Map<string, ContentTier>()
  const add = (url: string, tier: ContentTier) => {
    const known = tiers.get(url)
    if (known === undefined || tier < known) tiers.set(url, tier)
  }
  for (const { id, tier } of seed.createUnits(new Date(0))) {
    const url = seed.catalog[id]?.audioUrl
    if (url) add(url, asTier(tier))
  }
  for (const { tier, intro, imitations, exchange } of seed.patterns) {
    add(intro.audioUrl, asTier(tier))
    for (const { audioUrl } of imitations) add(audioUrl, asTier(tier))
    if (exchange) {
      add(exchange.callAudioUrl, asTier(tier))
      add(exchange.replyAudioUrl, asTier(tier))
    }
  }
  for (const { audioUrl, fromStage = 1 } of seed.passages) add(audioUrl, tierOfStage(fromStage))
  return tiers
}
