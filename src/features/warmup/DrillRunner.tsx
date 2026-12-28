import { useState } from 'react'
import { PrimaryButton } from '../../components/buttons'
import { IntroCard } from '../intro/IntroCard'
import { useLearner } from '../learner/LearnerContext'
import { HvptDrill } from './HvptDrill'
import { OrthographicDrill } from './OrthographicDrill'
import { SemanticFlash } from './SemanticFlash'
import type { DrillStep } from './buildDrillSteps'

interface DrillRunnerProps {
  /** Read once: progress made during the session must not reshuffle it. */
  createSteps: () => DrillStep[]
  onFinish: () => void
}

export function DrillRunner({ createSteps, onFinish }: DrillRunnerProps) {
  const { units } = useLearner()
  const [steps] = useState(createSteps)
  const [index, setIndex] = useState(0)
  const step = steps[index]

  if (!step) {
    return (
      <section className="flex flex-1 flex-col justify-center gap-6 text-center">
        <p className="text-lg">אין כרגע מה לתרגל כאן. המילים ישובו כשיגיע הזמן לרענן אותן.</p>
        <PrimaryButton onClick={onFinish}>להמשיך</PrimaryButton>
      </section>
    )
  }

  const next = () => (index + 1 < steps.length ? setIndex(index + 1) : onFinish())
  const unit = step.kind === 'hvpt' ? undefined : units.find(({ id }) => id === step.unitId)

  return (
    <>
      <p className="mb-4 text-sm text-muted">
        {index + 1} מתוך {steps.length}
      </p>
      {step.kind === 'hvpt' && <HvptDrill key={index} trial={step.trial} onDone={next} />}
      {step.kind === 'intro' && unit && <IntroCard key={index} unit={unit} onDone={next} />}
      {step.kind === 'orthographic' && unit && (
        <OrthographicDrill key={index} unit={unit} onDone={next} />
      )}
      {step.kind === 'semantic' && unit && <SemanticFlash key={index} unit={unit} onDone={next} />}
    </>
  )
}
