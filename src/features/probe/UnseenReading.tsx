import { useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { TargetText } from '../../components/TargetText'
import { PrimaryButton } from '../../components/buttons'
import type { ReadingMeasurement } from '../../engine/probe'
import { selectProbePassage } from '../../engine/probeSchedule'
import { scoreComprehension } from '../../engine/reading'
import { useLearner } from '../learner/LearnerContext'
import { QuestionForm } from '../reading/QuestionForm'
import { StudioControls } from '../reading/StudioControls'
import { useScrollToTop } from '../shared/useScrollToTop'

/**
 * One silent reading of a new text, then questions from memory. There is no pacer, audio or
 * explanation, because this measures reading without help.
 */
export function UnseenReading({ onDone }: { onDone: (reading: ReadingMeasurement) => void }) {
  const pack = useActivePack()
  const { seed, probeExposures, markProbePassageShown } = useLearner()
  // Chosen once: showing the text changes the exposures it is chosen by.
  const [selection] = useState(() =>
    selectProbePassage(seed.probePassages, probeExposures, new Date()),
  )
  const [stage, setStage] = useState<'ready' | 'reading' | 'questions'>('ready')
  const startedAtRef = useRef(0)
  const elapsedMsRef = useRef(0)

  useScrollToTop(stage)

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

  const finish = (answers: readonly string[]) =>
    onDone({
      passageId: passage.id,
      isPassageUnseen: isUnseen,
      unitCount: passage.unitCount,
      elapsedMs: elapsedMsRef.current,
      comprehensionRatio: scoreComprehension(passage.comprehensionQuestions, answers, pack).ratio,
    })

  if (stage === 'questions') {
    return (
      <QuestionForm
        questions={passage.comprehensionQuestions}
        onSubmit={finish}
        onSkip={() => finish([])}
      />
    )
  }

  if (stage === 'ready') {
    return (
      <section className="flex flex-1 flex-col gap-4">
        <h2 className="text-xl font-bold">קריאה שקטה</h2>
        <p>קראו סיפור קצר פעם אחת, בקצב שנוח לכם. אחר כך יבואו שתי שאלות, בלי הטקסט.</p>
        <p className="text-muted">המדידה מתחילה כשהסיפור מופיע.</p>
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
