import type { EnforcementTier } from '../../../engine/types'
import type { ContentTier } from '../../types'
import type { LexiconEntry } from './lexiconSources'

const TIERS: Readonly<Record<string, EnforcementTier>> = {
  r: 'red_flag',
  y: 'register_upgrade',
  g: 'myth_ok',
}

/**
 * One line for each word:
 * `id | r, y or g | pointed text | meaning | instead of | tip | example | answer (0 or 1) | rivals`.
 * The last part is what a question offers next to the right form: two words for a high word, and
 * nothing where the common slip itself is the rival. After `=` it holds all the options, the right
 * one first, for forms that only vowel points tell apart.
 */
export const rows = (
  tier: ContentTier,
  trap: string,
  categories: readonly [string, string],
  text: string,
): LexiconEntry[] =>
  text
    .trim()
    .split('\n')
    .map((line) => {
      const [id, mark, spoken, meaningL1, avoid, tipL1, example, answer, rivals = ''] = line
        .split('|')
        .map((part) => part.trim()) as [string, string, string, string, string, string, string, string, string?]
      return {
        id,
        tier,
        enforcementTier: TIERS[mark]!,
        trap,
        spoken,
        meaningL1,
        ...(avoid !== '-' && { avoid }),
        tipL1,
        example,
        categories,
        answer: Number(answer) as 0 | 1,
        ...(rivals && (rivals.startsWith('=') ? { options: rivals.slice(1).split(';') } : { rivals: rivals.split(';') })),
      }
    })
