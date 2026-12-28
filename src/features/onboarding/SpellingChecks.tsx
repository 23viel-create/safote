import { useState } from 'react'
import type { UnitCheck } from '../../engine/diagnostic'
import { useLearner } from '../learner/LearnerContext'
import { OrthographicTask } from '../warmup/OrthographicDrill'

/** Spelling by ear, without feedback: a check of what is known, not practice. */
export function SpellingChecks({ onDone }: { onDone: (checks: UnitCheck[]) => void }) {
  const { seed, units } = useLearner()
  const [checks, setChecks] = useState<UnitCheck[]>([])
  const ids = seed.diagnosticUnitIds
  const unit = units.find(({ id }) => id === ids[checks.length])

  if (!unit) return null

  return (
    <>
      <p className="mb-4 text-sm text-muted">
        {checks.length + 1} מתוך {ids.length}. אם לא בטוחים, פשוט נחשו.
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
