import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton } from '../../components/buttons'
import { packLabels } from '../../components/packLabels'
import type { UnitCheck } from '../../engine/diagnostic'
import { type PrecisionCheck, type PrecisionKind, drawPrecisionChecks } from '../../engine/precision'
import { WholeWordCheck } from '../warmup/WholeWordTask'

/** Whole words in real sentences, without feedback: a check of what is known, not practice. */
export function PrecisionChecks({
  pool,
  counts,
  onDone,
}: {
  pool: readonly PrecisionCheck[]
  counts: Readonly<Partial<Record<PrecisionKind, number>>>
  onDone: (checks: UnitCheck[]) => void
}) {
  const labels = packLabels(useActivePack())
  const [items] = useState(() => drawPrecisionChecks(pool, counts, Math.random))
  const [hasStarted, setHasStarted] = useState(false)
  const [checks, setChecks] = useState<UnitCheck[]>([])
  const item = items[checks.length]

  if (!hasStarted) {
    return (
      <section className="flex flex-1 flex-col gap-4">
        <h2 className="text-xl font-bold">{labels.precisionTitle}</h2>
        <p>
          {labels.precisionIntro} {items.length} שאלות קצרות.
        </p>
        <p className="text-muted">אם לא בטוחים, פשוט נחשו.</p>
        <PrimaryButton className="mt-auto" onClick={() => setHasStarted(true)}>
          להתחיל
        </PrimaryButton>
      </section>
    )
  }
  if (!item) return null

  return (
    <>
      <p className="mb-4 text-sm text-muted">
        {checks.length + 1} מתוך {items.length}
      </p>
      <WholeWordCheck
        key={item.id}
        choice={item}
        onAnswer={(answer) => {
          const next = [...checks, { unitId: item.unitId ?? item.id, ...answer }]
          if (next.length < items.length) setChecks(next)
          else onDone(next)
        }}
      />
    </>
  )
}
