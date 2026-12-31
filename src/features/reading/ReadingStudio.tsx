import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { useScaffold } from '../../components/ScaffoldContext'
import { ReasonPill } from '../../components/ReasonPill'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { ScaffoldedText } from '../../components/ScaffoldedText'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { usePreferences } from '../settings/PreferencesContext'
import { useReportProgress } from '../session/SessionProgress'
import { useScrollToTop } from '../shared/useScrollToTop'
import { AudioPass } from './AudioPass'
import { PassBanner, PassMarker } from './PassMarker'
import { StoryChecks } from './StoryChecks'
import { StoryIntro } from './StoryIntro'
import type { PassNumber } from './PassageText'
import { SilentPass } from './SilentPass'
import { useStressFade } from './useStressFade'
import type { ReadingPassage } from '../../engine/types'
import type { SessionPlan } from '../../engine/conductor'
import { isDialogue, openPassages, orderPassages } from '../../engine/passageOrder'
import { DialectNote } from '../shared/DialectNote'

type Stage = PassNumber | 'choice' | 'questions'

const PASS_HINTS: Record<PassNumber, string> = {
  1: 'קראו יחד עם ההקלטה. הקשה על צירוף מציגה פירוש.',
  2: 'אותו קטע, קצת יותר מהר. נסו לקלוט צירופים שלמים.',
  3: 'הקו מלווה את הקריאה. אפשר להקדים אותו או לפגר אחריו.',
}

/** A dialogue is listened to twice, with nothing to read in silence and no questions. */
const DIALOGUE_HINTS: Record<1 | 2, string> = {
  1: 'הקשיבו לשיחה ועקבו אחרי השורות. הקשה על שורה מציגה פירוש.',
  2: 'אותה שיחה, קצת יותר מהר. נסו להבין בלי להסתכל.',
}

/** Share of the block behind the learner at each stage. */
const STAGE_PROGRESS: Record<Stage, number> = { 1: 0, 2: 0.25, 3: 0.5, choice: 0.75, questions: 0.75 }

interface ReadingStudioProps {
  /** Only the first pass is expected; everything after it is offered, not assumed. */
  isCalm: boolean
  /** Why the conductor chose its passage. */
  planned: SessionPlan['passage']
  onFinish: (passage: ReadingPassage) => void
}

export function ReadingStudio({ isCalm, planned, onFinish }: ReadingStudioProps) {
  const pack = useActivePack()
  const { expectsScript } = useScaffold()
  const { passages, sessionLogs } = useLearner()
  const { currentStage } = useCoach().snapshot
  const [ordered] = useState(() =>
    orderPassages(
      openPassages(passages, currentStage, 'reading'),
      sessionLogs,
      pack.thresholds.fluencyCoverageMin,
    ),
  )
  const [passageIndex, setPassageIndex] = useState(0)
  const [stage, setStage] = useState<Stage>(1)
  const [silentReadingMs, setSilentReadingMs] = useState<number | null>(null)
  const passage = ordered[passageIndex]
  const { isStoryIntroSkipped } = usePreferences()
  const [isIntroOver, setIsIntroOver] = useState(isStoryIntroSkipped)
  const fade = useStressFade(passage, stage === 1 || stage === 2 ? stage : 3)

  useScrollToTop(`${passageIndex}-${stage}-${isIntroOver}`)
  useReportProgress(STAGE_PROGRESS[stage])

  if (!passage) return <p>אין כרגע קטעים זמינים.</p>
  const finish = () => onFinish(passage)
  const isTalk = isDialogue(passage)

  // A dialogue has neither a third pass nor checks, so the explanation would not fit it.
  if (!isIntroOver && !isTalk) return <StoryIntro onStart={() => setIsIntroOver(true)} />

  if (stage === 'questions') {
    return (
      <StoryChecks passage={passage} silentReadingMs={silentReadingMs} onDone={finish} />
    )
  }

  if (stage === 'choice') {
    return (
      <section className="flex flex-1 flex-col justify-center gap-4">
        <h2 className="text-xl font-bold">הקטע הסתיים</h2>
        <p className="text-muted">אפשר לעצור כאן, או לענות על שלוש בדיקות קצרות בתוך הסיפור.</p>
        <PrimaryButton onClick={finish}>לסיים</PrimaryButton>
        <SecondaryButton onClick={() => setStage('questions')}>לשלוש הבדיקות</SecondaryButton>
      </section>
    )
  }

  const afterReading: Stage = isCalm ? 'choice' : 'questions'
  const nextPass: PassNumber = stage === 1 ? 2 : 3

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header>
        <div className="flex min-h-12 items-center justify-between gap-3">
          <PassMarker pass={stage} count={isTalk ? 2 : 3} />
          {stage === 1 && ordered.length > 1 && (
            <button
              type="button"
              className="touch-target focus-ring text-sm text-accent"
              onClick={() => setPassageIndex((passageIndex + 1) % ordered.length)}
            >
              {isTalk ? 'שיחה אחרת' : 'קטע אחר'}
            </button>
          )}
        </div>
        <PassBanner pass={stage} isTalk={isTalk} />
        <p className="mt-1 text-sm text-muted">
          {isTalk && stage !== 3 ? DIALOGUE_HINTS[stage] : (pack.uiCopy.passHintsL1 ?? PASS_HINTS)[stage]}
        </p>
        {planned?.passageId === passage.id && (
          <div className="mt-3">
            <ReasonPill>{planned.reasonL1}</ReasonPill>
          </div>
        )}
        <p className="mt-4">
          <ScaffoldedText
            text={fade(passage.title)}
            mode={expectsScript ? 'with_script' : 'sound_only'}
            className="font-reading text-2xl leading-snug font-bold"
            rubyMoment={stage}
          />
        </p>
        <DialectNote audioUrl={passage.audioUrl} />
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
              {isTalk && stage === 2 ? (
                <PrimaryButton className="flex-1" onClick={finish}>
                  להמשיך
                </PrimaryButton>
              ) : (
                <PrimaryButton className="flex-1" onClick={() => setStage(nextPass)}>
                  {nextPass === 2 ? 'למעבר 2, קצת יותר מהר' : 'למעבר 3, קריאה שקטה'}
                </PrimaryButton>
              )}
              {isTalk && stage === 1 && (
                <SecondaryButton onClick={finish}>מספיק להיום</SecondaryButton>
              )}
              {!isTalk && (
                <SecondaryButton onClick={() => setStage(afterReading)}>
                  {isCalm ? 'מספיק להיום' : 'לבדיקות'}
                </SecondaryButton>
              )}
            </div>
          }
        />
      )}
    </div>
  )
}
