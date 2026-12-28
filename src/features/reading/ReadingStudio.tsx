import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { TargetText } from '../../components/TargetText'
import { useLearner } from '../learner/LearnerContext'
import { useScrollToTop } from '../shared/useScrollToTop'
import { AudioPass } from './AudioPass'
import { ComprehensionCheck } from './ComprehensionCheck'
import type { PassNumber } from './PassageText'
import { SilentPass } from './SilentPass'
import { orderPassages } from './pickNextPassage'

type Stage = PassNumber | 'choice' | 'questions'

const PASS_GUIDE: Record<PassNumber, { title: string; hint: string }> = {
  1: { title: 'סבב 1: קריאה עם שמע', hint: 'קראו יחד עם ההקלטה. הקשה על צירוף מציגה פירוש.' },
  2: { title: 'סבב 2: קצת יותר מהר', hint: 'אותו קטע, מהר יותר. נסו לקלוט צירופים שלמים.' },
  3: { title: 'סבב 3: קריאה שקטה', hint: 'הקו מלווה את הקריאה. אפשר להקדים אותו או לפגר אחריו.' },
}

interface ReadingStudioProps {
  /** Only the first pass is expected; everything after it is offered, not assumed. */
  isCalm: boolean
  onFinish: (passageId: string) => void
}

export function ReadingStudio({ isCalm, onFinish }: ReadingStudioProps) {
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
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-semibold">{PASS_GUIDE[stage].title}</h2>
          {stage === 1 && ordered.length > 1 && (
            <button
              type="button"
              className="touch-target -my-3 text-sm text-accent"
              onClick={() => setPassageIndex((passageIndex + 1) % ordered.length)}
            >
              קטע אחר
            </button>
          )}
        </div>
        <p className="text-sm text-muted">{PASS_GUIDE[stage].hint}</p>
        <TargetText as="p" className="mt-4 text-2xl font-bold">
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
