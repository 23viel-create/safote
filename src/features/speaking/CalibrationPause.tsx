import { useEffect, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { MixedText } from '../../components/MixedText'
import { ScaffoldedText } from '../../components/ScaffoldedText'
import { TargetText } from '../../components/TargetText'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { selectTrapReminders } from '../../engine/traps'
import type { LexicalUnit, ReadingPassage } from '../../engine/types'
import { AIServiceError, type AudioRecording, type TransferCorrection } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { useTaughtText } from '../shared/useTaughtText'
import { FailureCode } from '../shared/FailureCode'
import { AI_FAILURE_TEXT } from '../shared/aiFailureText'
import { useClipPlayer } from '../shared/useClipPlayer'

type AiFeedback = 'off' | 'loading' | AIServiceError | TransferCorrection[]

interface CalibrationPauseProps {
  passage: ReadingPassage
  recording: AudioRecording | null
  onContinue: () => void
}

/** A short stop between rounds 1 and 2: listen back, and take at most two things along. */
export function CalibrationPause({ passage, recording, onContinue }: CalibrationPauseProps) {
  const pack = useActivePack()
  const { units, seed, ai } = useLearner()
  const { play, hasFailed } = useClipPlayer()
  const [reminders] = useState(() => {
    const linkedIds = new Set(passage.phrases.flatMap((phrase) => phrase.unitIds))
    return selectTrapReminders(
      units.filter((unit) => linkedIds.has(unit.id)),
      pack,
    )
  })
  const [feedback, setFeedback] = useState<AiFeedback>(ai && recording ? 'loading' : 'off')

  useEffect(() => {
    if (!ai || !recording) return
    let active = true
    ai.getMini432Feedback(recording, {
      l1Code: pack.l1Code,
      l2Code: pack.l2Code,
      topic: passage.title,
      focusTraps: reminders.map((unit) => unit.text),
    }).then(
      (corrections) => active && setFeedback(corrections),
      (error: unknown) =>
        active &&
        setFeedback(error instanceof AIServiceError ? error : new AIServiceError('network', '', error)),
    )
    return () => {
      active = false
    }
  }, [ai, recording, pack, passage, reminders])

  const corrections = Array.isArray(feedback) ? feedback : []

  return (
    <section className="flex flex-1 flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold">עצירה קצרה</h2>
        <p className="mt-1 text-muted">
          {recording
            ? 'הקשיבו לעצמכם, ובחרו דבר אחד לשים לב אליו בסבב הבא.'
            : 'קחו נשימה, ובחרו דבר אחד לשים לב אליו בסבב הבא.'}
        </p>
      </div>
      {recording && (
        <SecondaryButton onClick={() => void play([recording.url])}>
          להשמיע את סבב 1
        </SecondaryButton>
      )}
      {hasFailed && <p className="text-sm text-warn">ההשמעה לא הצליחה. נסו שוב.</p>}

      <p role="status" className="text-sm text-muted">
        {feedback === 'loading' && 'המשוב בדרך. בינתיים, הנה מה שכדאי לבדוק:'}
        {Array.isArray(feedback) &&
          (corrections.length > 0
            ? 'מתוך מה שאמרתם:'
            : 'לא נמצא משהו לתקן. הנה מה שכדאי לשמור עליו:')}
        {(feedback === 'off' || feedback instanceof AIServiceError) &&
          reminders.length > 0 && 'אם השתמשתם בביטויים האלה, בדקו:'}
      </p>
      <ul className="divide-y divide-line">
        {corrections.length > 0
          ? corrections.map((correction) => (
              <Correction key={correction.said} correction={correction} />
            ))
          : reminders.map((unit) => (
              <Reminder key={unit.id} unit={unit} tip={seed.catalog[unit.id]?.tipL1} />
            ))}
      </ul>
      {/* Below the reminders, so that they stay where they are. */}
      <div role="status" data-ai-failure className="text-sm text-muted">
        {feedback instanceof AIServiceError && (
          <>
            <p>משוב ה-AI לא הגיע הפעם. {AI_FAILURE_TEXT[feedback.reason]}</p>
            <FailureCode code={feedback.code} />
          </>
        )}
      </div>

      <PrimaryButton className="mt-auto" onClick={onContinue}>
        לסבב 2
      </PrimaryButton>
    </section>
  )
}

function Correction({ correction: { said, better, explanationL1 } }: { correction: TransferCorrection }) {
  return (
    <li className="py-3">
      <TargetText as="p" className="text-muted">
        {said}
      </TargetText>
      <TargetText as="p" className="text-lg font-semibold">
        {better}
      </TargetText>
      <p className="mt-1 text-sm">
        <MixedText>{explanationL1}</MixedText>
      </p>
    </li>
  )
}

function Reminder({ unit, tip }: { unit: LexicalUnit; tip: string | undefined }) {
  const taughtText = useTaughtText()
  return (
    <li className="py-3">
      <p>
        <ScaffoldedText text={taughtText(unit)} className="text-lg font-semibold" />
      </p>
      {tip && (
        <p className="mt-1 text-sm">
          <MixedText>{tip}</MixedText>
        </p>
      )}
    </li>
  )
}
