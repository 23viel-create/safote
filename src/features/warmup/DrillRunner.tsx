import { useMemo, useState } from 'react'
import { PrimaryButton } from '../../components/buttons'
import { ItemNote, useRefresher } from '../foundations/RefresherContext'
import { IntroCard } from '../intro/IntroCard'
import { useLearner } from '../learner/LearnerContext'
import { useReportProgress } from '../session/SessionProgress'
import { ItemScope } from '../session/SessionResults'
import { HvptDrill } from './HvptDrill'
import { OrthographicDrill } from './OrthographicDrill'
import { SemanticFlash } from './SemanticFlash'
import { WholeWordDrill } from './WholeWordTask'
import type { DrillStep } from './buildDrillSteps'

interface DrillRunnerProps {
  /** Read once: progress made during the session must not reshuffle it. */
  createSteps: () => DrillStep[]
  onFinish: () => void
}

export function DrillRunner({ createSteps, onFinish }: DrillRunnerProps) {
  const { units, seed } = useLearner()
  const { clear } = useRefresher()
  const [steps] = useState(createSteps)
  const [index, setIndex] = useState(0)
  const step = steps[index]

  const item = useMemo(() => ({ kind: 'drill', step: step! }) as const, [step])

  useReportProgress(steps.length > 0 ? index / steps.length : 0)

  if (!step) {
    return (
      <section className="flex flex-1 flex-col justify-center gap-6 text-center">
        <p className="text-lg">אין כרגע מה לתרגל כאן. המילים ישובו כשיגיע הזמן לרענן אותן.</p>
        <PrimaryButton onClick={onFinish}>להמשיך</PrimaryButton>
      </section>
    )
  }

  const next = () => {
    clear()
    if (index + 1 < steps.length) setIndex(index + 1)
    else onFinish()
  }
  const unit = step.kind === 'hvpt' ? undefined : units.find(({ id }) => id === step.unitId)

  return (
    <ItemScope item={item}>
    <div key={index} className="animate-enter flex flex-1 flex-col gap-3">
      <ItemNote reasonL1={step.reasonL1} />
      {step.kind === 'hvpt' && <HvptDrill trial={step.trial} onDone={next} />}
      {step.kind === 'intro' && unit && <IntroCard unit={unit} onDone={next} />}
      {step.kind === 'orthographic' &&
        unit &&
        (seed.catalog[unit.id]?.wholeWord ? (
          <WholeWordDrill unit={unit} onDone={next} />
        ) : (
          <OrthographicDrill unit={unit} onDone={next} />
        ))}
      {step.kind === 'semantic' && unit && <SemanticFlash unit={unit} onDone={next} />}
    </div>
    </ItemScope>
  )
}
