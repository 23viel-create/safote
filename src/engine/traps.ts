import type { LanguagePack, LexicalUnit } from './types'

/**
 * Units whose transfer trap is worth checking in one's own speech. One per trap type
 * first, so the reminders differ; then units not yet automatic; then the given order.
 */
export function selectTrapReminders(
  units: readonly LexicalUnit[],
  pack: Pick<LanguagePack, 'spokenTrapTags'>,
  maxItems = 2,
): LexicalUnit[] {
  const byTag = pack.spokenTrapTags.map((tag) =>
    units
      .filter((unit) => unit.transferTrapTag === tag)
      .sort((a, b) => Number(a.stage === 'automated') - Number(b.stage === 'automated')),
  )
  const longest = Math.max(0, ...byTag.map((group) => group.length))
  return Array.from({ length: longest }, (_, i) => byTag.flatMap((group) => group[i] ?? []))
    .flat()
    .slice(0, maxItems)
}
