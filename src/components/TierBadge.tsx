import type { EnforcementTier } from '../engine/types'

const TIERS: Readonly<Record<EnforcementTier, { labelL1: string; look: string }>> = {
  red_flag: { labelL1: 'אדום — חובה לתקן', look: 'text-tier-red' },
  register_upgrade: { labelL1: 'צהוב — שדרוג משלב', look: 'text-tier-yellow' },
  myth_ok: { labelL1: 'ירוק — מיתוס (תקין!)', look: 'text-success' },
}

/**
 * How much a deviation matters: an error, a matter of register, or no error at all. The words say
 * it, and the color only repeats them.
 */
export function TierBadge({ tier, className = '' }: { tier: EnforcementTier | undefined; className?: string }) {
  if (!tier) return null
  const { labelL1, look } = TIERS[tier]
  return (
    <span
      data-tier={tier}
      className={`inline-flex items-center gap-1.5 rounded-full bg-elevated px-2.5 py-0.5 text-sm font-semibold ${look} ${className}`}
    >
      <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-current" />
      {labelL1}
    </span>
  )
}
