import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { ScreenHeader } from '../../components/ScreenHeader'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { type UnitCheck, scoreDiagnostic } from '../../engine/diagnostic'
import type { ReadingMeasurement, SemanticTrial } from '../../engine/probe'
import type { WeeklyTransferProbe } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { ProbeResult } from '../probe/ProbeResult'
import { SemanticTrials } from '../probe/SemanticTrials'
import { UnseenReading } from '../probe/UnseenReading'
import { useScrollToTop } from '../shared/useScrollToTop'
import { SpellingChecks } from './SpellingChecks'

const PLANNED_TRIALS = 20

interface DiagnosticProps {
  /** Label of the way out, which is offered at every step. */
  exitLabel: string
  onExit: () => void
  onDone: () => void
}

/** Five minutes that set week 0 and decide which words start with Errorless Intro. */
export function Diagnostic({ exitLabel, onExit, onDone }: DiagnosticProps) {
  const pack = useActivePack()
  const { units, updateUnit, saveProbe } = useLearner()
  const [hasStarted, setHasStarted] = useState(false)
  const [reading, setReading] = useState<ReadingMeasurement | null>(null)
  const [trials, setTrials] = useState<SemanticTrial[] | null>(null)
  const [baseline, setBaseline] = useState<WeeklyTransferProbe | null>(null)
  const step = !reading ? 1 : !trials ? 2 : 3

  useScrollToTop(baseline ? 'done' : step)

  const finish = (checks: UnitCheck[]) => {
    if (!reading || !trials) return
    const now = new Date()
    const result = scoreDiagnostic({ pack, units, reading, trials, checks, now })
    for (const unit of result.updatedUnits) updateUnit(unit.id, () => unit)
    saveProbe(result.baseline)
    setBaseline(result.baseline)
  }

  if (!hasStarted) {
    return (
      <main className="flex flex-1 flex-col gap-5 py-8">
        <h1 className="text-2xl font-bold">נקודת הפתיחה שלכם</h1>
        <p>
          חמש דקות שעוזרות להתאים את המילים הראשונות, ולראות בהמשך מה השתנה. אין ציון ואין תשובה
          שמקלקלת משהו.
        </p>
        <ol className="divide-y divide-line">
          <li className="py-3">קריאה שקטה של סיפור קצר, ושתי שאלות</li>
          <li className="py-3">החלטות מהירות על 20 מילים</li>
          <li className="py-3">השלמת אותיות בשמונה מילים, עם שמע</li>
        </ol>
        <PrimaryButton className="mt-auto" onClick={() => setHasStarted(true)}>
          להתחיל את הבדיקה
        </PrimaryButton>
        <SecondaryButton onClick={onExit}>{exitLabel}</SecondaryButton>
      </main>
    )
  }

  return (
    <>
      <ScreenHeader
        title={baseline ? 'נקודת פתיחה' : `פתיחה · ${step} מתוך 3`}
        progress={baseline ? 1 : (step - 1) / 3}
        action={
          !baseline && (
            <button
              type="button"
              onClick={onExit}
              className="touch-target focus-ring px-3 text-sm text-accent"
            >
              {exitLabel}
            </button>
          )
        }
      />
      <main className="flex flex-1 flex-col pb-5">
        {baseline ? (
          <ProbeResult
            title="נקודת הפתיחה נשמרה"
            detail="המילים הראשונות הותאמו לתשובות שלכם. מכאן משווים רק אתכם לעצמכם."
            probe={baseline}
            metricIds={['unseenReadingSpeed', 'semanticMeanRtMs', 'semanticCvrt']}
            onClose={onDone}
          />
        ) : step === 1 ? (
          <UnseenReading onDone={setReading} />
        ) : step === 2 ? (
          <SemanticTrials plannedCount={PLANNED_TRIALS} onDone={setTrials} />
        ) : (
          <SpellingChecks onDone={finish} />
        )}
      </main>
    </>
  )
}
