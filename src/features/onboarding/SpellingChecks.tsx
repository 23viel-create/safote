import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton } from '../../components/buttons'
import type { UnitCheck } from '../../engine/diagnostic'
import { useLearner } from '../learner/LearnerContext'
import { OrthographicTask } from '../warmup/OrthographicDrill'

/** Spelling by ear, without feedback: a check of what is known, not practice. */
export function SpellingChecks({
  unitIds: ids,
  onDone,
}: {
  unitIds: readonly string[]
  onDone: (checks: UnitCheck[]) => void
}) {
  const { units } = useLearner()
  const { scriptSystem } = useActivePack()
  const [hasStarted, setHasStarted] = useState(false)
  const [checks, setChecks] = useState<UnitCheck[]>([])
  const unit = units.find(({ id }) => id === ids[checks.length])

  // Starting with a tap also lets phones open the keyboard for the first word.
  if (!hasStarted) {
    return (
      <section className="flex flex-1 flex-col gap-4">
        <h2 className="text-xl font-bold">כתיב לפי שמיעה</h2>
        <p>תשמעו מילה, ותשלימו {scriptSystem.copyL1?.missingL1 ?? 'את האותיות שחסרות בה'}. {ids.length} מילים קצרות.</p>
        <p className="text-muted">אם לא בטוחים, פשוט נחשו.</p>
        <PrimaryButton className="mt-auto" onClick={() => setHasStarted(true)}>
          להתחיל
        </PrimaryButton>
      </section>
    )
  }

  if (!unit) return null

  return (
    <>
      <p className="mb-4 text-sm text-muted">
        {checks.length + 1} מתוך {ids.length}
      </p>
      <OrthographicTask
        key={unit.id}
        unit={unit}
        onAnswer={(answer) => {
          const next = [...checks, { unitId: unit.id, ...answer }]
          if (next.length < ids.length) setChecks(next)
          else onDone(next)
        }}
      />
    </>
  )
}
