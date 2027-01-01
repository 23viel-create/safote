import { useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { TargetText } from '../../components/TargetText'
import { PrimaryButton } from '../../components/buttons'
import type { ReadingMeasurement } from '../../engine/probe'
import { selectProbePassage } from '../../engine/probeSchedule'
import { scoreComprehension } from '../../engine/reading'
import { visibilityService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { packLabels } from '../../components/packLabels'
import { QuestionForm } from '../reading/QuestionForm'
import { StudioControls } from '../reading/StudioControls'
import { useScrollToTop } from '../shared/useScrollToTop'
import { NuanceQuestions } from './NuanceQuestions'

/**
 * One silent reading of a new text, then questions from memory. There is no pacer, audio or
 * explanation, because this measures reading without help.
 *
 * Leaving the app stops the measurement: time away would count as reading time. The learner
 * then starts over, with another text if there is one they have not seen.
 */
export function UnseenReading({ onDone }: { onDone: (reading: ReadingMeasurement) => void }) {
  const pack = useActivePack()
  const { seed, probeExposures, markProbePassageShown } = useLearner()
  // Chosen once: showing the text changes the exposures it is chosen by.
  const select = () => selectProbePassage(seed.probePassages, probeExposures, new Date())
  const [selection, setSelection] = useState(select)
  const [stage, setStage] = useState<'ready' | 'reading' | 'interrupted' | 'questions'>('ready')
  const startedAtRef = useRef(0)
  const elapsedMsRef = useRef(0)

  useScrollToTop(stage)

  const isReading = stage === 'reading'
  useEffect(
    () =>
      isReading ? visibilityService.subscribeToHidden(() => setStage('interrupted')) : undefined,
    [isReading],
  )

  if (!selection) return <p>אין כרגע קטעים זמינים.</p>
  const { passage, isUnseen } = selection

  const start = () => {
    markProbePassageShown(passage.id, new Date())
    startedAtRef.current = performance.now()
    setStage('reading')
  }

  const stop = () => {
    elapsedMsRef.current = performance.now() - startedAtRef.current
    setStage('questions')
  }

  const finish = (comprehensionRatio: number) =>
    onDone({
      passageId: passage.id,
      isPassageUnseen: isUnseen,
      unitCount: passage.unitCount,
      elapsedMs: elapsedMsRef.current,
      comprehensionRatio,
    })
  const grade = (answers: readonly string[]) =>
    finish(scoreComprehension(passage.comprehensionQuestions, answers, pack).ratio)

  if (stage === 'questions' && passage.nuanceChecks) {
    return <NuanceQuestions questions={passage.nuanceChecks} onDone={finish} />
  }

  if (stage === 'questions') {
    return (
      <QuestionForm
        questions={passage.comprehensionQuestions}
        onSubmit={grade}
        onSkip={() => grade([])}
      />
    )
  }

  if (stage === 'interrupted') {
    return (
      <section className="flex flex-1 flex-col gap-4">
        <h2 className="text-xl font-bold">הקריאה נעצרה באמצע</h2>
        <p>יצאתם לרגע מהאפליקציה, אז עצרנו את המדידה כדי שהקצב לא יתעוות. זה בסדר גמור.</p>
        <p className="text-muted">כשיהיו לכם שתי דקות שקטות, אפשר להתחיל מחדש.</p>
        <PrimaryButton
          className="mt-auto"
          onClick={() => {
            setSelection(select())
            setStage('ready')
          }}
        >
          להתחיל מחדש
        </PrimaryButton>
      </section>
    )
  }

  if (stage === 'ready') {
    return (
      <section className="flex flex-1 flex-col gap-4">
        <h2 className="text-xl font-bold">קריאה שקטה</h2>
        <p>{packLabels(pack).unseenReading}</p>
        <p className="text-muted">המדידה מתחילה כשהסיפור מופיע.</p>
        {!isUnseen && (
          <p className="text-muted">
            את הסיפור הזה ראיתם לאחרונה, ולכן קצב הקריאה הפעם לא ייספר בהתקדמות.
          </p>
        )}
        <PrimaryButton className="mt-auto" onClick={start}>
          להציג את הסיפור
        </PrimaryButton>
      </section>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-5">
      <TargetText as="div" className="font-reading text-[1.3125rem] leading-[1.75] [word-spacing:0.06em]">
        <p className="mb-4 text-2xl font-bold">{passage.title}</p>
        {passage.paragraphs.map((paragraph) => (
          <p key={paragraph} className="mb-4">
            {paragraph}
          </p>
        ))}
      </TargetText>
      <StudioControls>
        <PrimaryButton onClick={stop}>סיימתי לקרוא</PrimaryButton>
      </StudioControls>
    </div>
  )
}
