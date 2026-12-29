import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { ReasonPill } from '../../components/ReasonPill'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { TargetText } from '../../components/TargetText'
import { useLearner } from '../learner/LearnerContext'
import { useReportProgress } from '../session/SessionProgress'
import { useScrollToTop } from '../shared/useScrollToTop'
import { AudioPass } from './AudioPass'
import { ComprehensionCheck } from './ComprehensionCheck'
import { PassMarker } from './PassMarker'
import type { PassNumber } from './PassageText'
import { SilentPass } from './SilentPass'
import type { SessionPlan } from '../../engine/conductor'
import { orderPassages } from '../../engine/passageOrder'

type Stage = PassNumber | 'choice' | 'questions'

const PASS_HINTS: Record<PassNumber, string> = {
  1: 'קראו יחד עם ההקלטה. הקשה על צירוף מציגה פירוש.',
  2: 'אותו קטע, קצת יותר מהר. נסו לקלוט צירופים שלמים.',
  3: 'הקו מלווה את הקריאה. אפשר להקדים אותו או לפגר אחריו.',
}

/** Share of the block behind the learner at each stage. */
const STAGE_PROGRESS: Record<Stage, number> = { 1: 0, 2: 0.25, 3: 0.5, choice: 0.75, questions: 0.75 }

interface ReadingStudioProps {
  /** Only the first pass is expected; everything after it is offered, not assumed. */
  isCalm: boolean
  /** Why the conductor chose its passage. */
  planned: SessionPlan['passage']
  onFinish: (passageId: string) => void
}

export function ReadingStudio({ isCalm, planned, onFinish }: ReadingStudioProps) {
  const pack = useActivePack()
  const { passages, sessionLogs } = useLearner()
  const [ordered] = useState(() =>
    orderPassages(passages, sessionLogs, pack.thresholds.fluencyCoverageMin),
  )
  const [passageIndex, setPassageIndex] = useState(0)
  const [stage, setStage] = useState<Stage>(1)
  const [silentReadingMs, setSilentReadingMs] = useState<number | null>(null)
  const passage = ordered[passageIndex]

  useScrollToTop(`${passageIndex}-${stage}`)
  useReportProgress(STAGE_PROGRESS[stage])

  if (!passage) return <p>אין כרגע קטעים זמינים.</p>
  const finish = () => onFinish(passage.id)

  if (stage === 'questions') {
    return (
      <ComprehensionCheck passage={passage} silentReadingMs={silentReadingMs} onDone={finish} />
    )
  }

  if (stage === 'choice') {
    return (
      <section className="flex flex-1 flex-col justify-center gap-4">
        <h2 className="text-xl font-bold">הקטע הסתיים</h2>
        <p className="text-muted">אפשר לעצור כאן, או לענות על שתי שאלות קצרות על הסיפור.</p>
        <PrimaryButton onClick={finish}>לסיים</PrimaryButton>
        <SecondaryButton onClick={() => setStage('questions')}>לענות על שתי שאלות</SecondaryButton>
      </section>
    )
  }

  const afterReading: Stage = isCalm ? 'choice' : 'questions'
  const nextPass: PassNumber = stage === 1 ? 2 : 3

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header>
        <div className="flex min-h-12 items-center justify-between gap-3">
          <PassMarker pass={stage} />
          {stage === 1 && ordered.length > 1 && (
            <button
              type="button"
              className="touch-target focus-ring text-sm text-accent"
              onClick={() => setPassageIndex((passageIndex + 1) % ordered.length)}
            >
              קטע אחר
            </button>
          )}
        </div>
        <p className="mt-1 text-sm text-muted">{PASS_HINTS[stage]}</p>
        {planned?.passageId === passage.id && (
          <div className="mt-3">
            <ReasonPill>{planned.reasonL1}</ReasonPill>
          </div>
        )}
        <TargetText as="p" className="mt-4 font-reading text-2xl leading-snug font-bold">
          {passage.title}
        </TargetText>
      </header>

      {stage === 3 ? (
        <SilentPass
          passage={passage}
          onFinish={(elapsedMs) => {
            setSilentReadingMs(elapsedMs)
            setStage(afterReading)
          }}
        />
      ) : (
        <AudioPass
          key={`${passage.id}-${stage}`}
          passage={passage}
          pass={stage}
          autoStart={stage === 2}
          endActions={
            <div className="flex gap-3">
              <PrimaryButton className="flex-1" onClick={() => setStage(nextPass)}>
                {nextPass === 2 ? 'לסבב 2, קצת יותר מהר' : 'לסבב 3, קריאה שקטה'}
              </PrimaryButton>
              <SecondaryButton onClick={() => setStage(afterReading)}>
                {isCalm ? 'מספיק להיום' : 'לשאלות'}
              </SecondaryButton>
            </div>
          }
        />
      )}
    </div>
  )
}
