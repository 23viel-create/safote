import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { ScreenHeader } from '../../components/ScreenHeader'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import type { ReadingMeasurement, SemanticTrial } from '../../engine/probe'
import { DiagnosticResult } from '../assessments/DiagnosticResult'
import { type DiagnosticOutcome, useApplyDiagnostic } from '../assessments/useApplyDiagnostic'
import { useLearner } from '../learner/LearnerContext'
import { SemanticTrials } from '../probe/SemanticTrials'
import { UnseenReading } from '../probe/UnseenReading'
import { useScrollToTop } from '../shared/useScrollToTop'
import { packLabels } from '../../components/packLabels'
import { PrecisionChecks } from './PrecisionChecks'
import { SpellingChecks } from './SpellingChecks'
import { StartingProfile } from './StartingProfile'

const PLANNED_TRIALS = 20
/** For speakers of the language: rare words first, then where usage slips. */
const PRECISION_ITEMS = { vocabulary: 4, norm: 3, myth: 2, spelling: 2, punctuation: 1 } as const

interface DiagnosticProps {
  /** Label of the way out, which is offered at every step. */
  exitLabel: string
  onExit: () => void
  /** Goes straight into the first session. Not used when the diagnostic is repeated. */
  onDone: () => void
}

/**
 * Five minutes that set week 0, decide which words start with Errorless Intro, and place what
 * is already known. Repeated later, it can only raise what practice has reached.
 */
export function Diagnostic({ exitLabel, onExit, onDone }: DiagnosticProps) {
  const { probes, seed, isOnboarded } = useLearner()
  const pack = useActivePack()
  const { newScriptNoteL1, knowsScriptLabelL1 } = pack.uiCopy
  const labels = packLabels(pack)
  const isNew = !isOnboarded
  const apply = useApplyDiagnostic()
  /** Fixed when it opens, since finishing adds a probe. */
  const [isRepeat] = useState(probes.length > 0)
  const [hasStarted, setHasStarted] = useState(false)
  const [reading, setReading] = useState<ReadingMeasurement | null>(null)
  const [trials, setTrials] = useState<SemanticTrial[] | null>(null)
  const [outcome, setOutcome] = useState<DiagnosticOutcome | null>(null)
  const step = !reading ? 1 : !trials ? 2 : 3

  useScrollToTop(outcome ? 'done' : step)

  if (!hasStarted) {
    return (
      <main className="flex flex-1 flex-col gap-5 py-8">
        <h1 className="text-2xl font-bold">{isRepeat ? 'אבחון מחדש' : 'נקודת הפתיחה שלכם'}</h1>
        <p>
          {isRepeat
            ? 'חמש דקות שמראות מה התחזק מאז הפעם הקודמת. האבחון יכול רק לקדם: כל רמה שהשגתם נשארת שלכם, גם אם היום פחות זורם.'
            : 'חמש דקות שעוזרות להתאים את התרגול הראשון, ולראות בהמשך מה השתנה. אין ציון ואין תשובה שמקלקלת משהו.'}
        </p>
        {newScriptNoteL1 !== undefined && (
          <p className="rounded-2xl bg-tint p-4">
            {newScriptNoteL1} הבדיקה דורשת קריאה, ולכן היא רק למי שכבר קורא.
          </p>
        )}
        <ol className="divide-y divide-line">
          <li className="py-3">{labels.checkReading}</li>
          <li className="py-3">{labels.checkWords} 20 מילים</li>
          <li className="py-3">{labels.checkSpelling}</li>
        </ol>
        {newScriptNoteL1 !== undefined ? (
          <>
            <PrimaryButton className="mt-auto" onClick={onExit}>
              {isNew ? 'להתחיל מההתחלה' : exitLabel}
            </PrimaryButton>
            <SecondaryButton onClick={() => setHasStarted(true)}>{knowsScriptLabelL1}</SecondaryButton>
          </>
        ) : (
          <>
            <PrimaryButton className="mt-auto" onClick={() => setHasStarted(true)}>
              להתחיל את הבדיקה
            </PrimaryButton>
            <SecondaryButton onClick={onExit}>{exitLabel}</SecondaryButton>
          </>
        )}
      </main>
    )
  }

  return (
    <>
      <ScreenHeader
        title={
          isRepeat
            ? outcome
              ? 'אבחון מחדש'
              : `אבחון · ${step} מתוך 3`
            : outcome
              ? 'נקודת פתיחה'
              : `פתיחה · ${step} מתוך 3`
        }
        progress={outcome ? 1 : (step - 1) / 3}
        action={
          !outcome && (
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
        {outcome && isRepeat ? (
          <DiagnosticResult outcome={outcome} onClose={onExit} />
        ) : outcome ? (
          <StartingProfile probe={outcome.probe} onStart={onDone} onClose={onExit} />
        ) : step === 1 ? (
          <UnseenReading onDone={setReading} />
        ) : step === 2 || !reading || !trials ? (
          <SemanticTrials plannedCount={PLANNED_TRIALS} onDone={setTrials} />
        ) : seed.precisionChecks ? (
          <PrecisionChecks
            pool={seed.precisionChecks}
            counts={PRECISION_ITEMS}
            onDone={(checks) => setOutcome(apply(reading, trials, checks))}
          />
        ) : (
          <SpellingChecks
            unitIds={seed.diagnosticUnitIds}
            onDone={(checks) => setOutcome(apply(reading, trials, checks))}
          />
        )}
      </main>
    </>
  )
}
