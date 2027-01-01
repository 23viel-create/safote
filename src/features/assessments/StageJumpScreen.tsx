import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { MixedText } from '../../components/MixedText'
import { ScreenHeader } from '../../components/ScreenHeader'
import { type PackLabels, packLabels } from '../../components/packLabels'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import {
  type StageJumpOutcome,
  type StageJumpPlan,
  type StageJumpResults,
  evaluateStageJump,
} from '../../engine/assessments'
import { hasScriptChecks } from '../../engine/conductor'
import type { ProgressionSnapshot } from '../../engine/levels'
import type { TrackId } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { SemanticTrials } from '../probe/SemanticTrials'
import { SpeechStep } from '../probe/SpeechStep'
import { UnseenReading } from '../probe/UnseenReading'
import { useScrollToTop } from '../shared/useScrollToTop'
import { LettersCheck } from './LettersCheck'
import { LevelChanges } from './LevelChanges'
import { PatternsCheck } from './PatternsCheck'
import { jumpHint, testedList } from './jumpText'

const PLANNED_TRIALS = 24

/** What each part takes, so that nobody is surprised halfway. */
const MINUTES: Record<TrackId, number> = {
  letters_sounds: 2,
  vocabulary: 1.5,
  patterns: 2,
  reading: 2.5,
  speaking: 1,
}

const partText = (trackId: TrackId, labels: PackLabels): string =>
  ({
    letters_sounds: labels.jumpLetters,
    vocabulary: `${labels.checkWords} 24 מילים`,
    patterns: labels.jumpPatterns,
    reading: labels.jumpReading,
    speaking: 'עד דקה של דיבור חופשי, במיקרופון',
  })[trackId]

interface StageJumpScreenProps {
  onPractice: (trackId: TrackId) => void
  onClose: () => void
}

/** A test of only what holds the next stage back. It is judged and saved when it is complete. */
export function StageJumpScreen({ onPractice, onClose }: StageJumpScreenProps) {
  const pack = useActivePack()
  const { seed, assessment, saveAssessment } = useLearner()
  const { stageJump, snapshot, snapshotWith } = useCoach()
  /** Fixed at the start: showing the story changes what the plan is made of. */
  const [plan, setPlan] = useState<StageJumpPlan | null>(null)
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<StageJumpResults>({})
  const [prompt] = useState(
    () => seed.speakingChecksL1[Math.floor(Math.random() * seed.speakingChecksL1.length)],
  )
  const [end, setEnd] = useState<{
    outcome: StageJumpOutcome
    before: ProgressionSnapshot
    after: ProgressionSnapshot
  } | null>(null)

  useScrollToTop(end ? 'end' : plan ? index : 'preview')

  const finishPart = (part: StageJumpResults) => {
    if (!plan) return
    const next = { ...results, ...part }
    setResults(next)
    if (index + 1 < plan.tracks.length) return setIndex(index + 1)
    const outcome = evaluateStageJump(plan, next, {
      pack,
      progression: snapshot,
      record: assessment,
      now: new Date(),
    })
    saveAssessment(outcome.record)
    setEnd({
      outcome,
      before: snapshot,
      after: snapshotWith({ assessment: outcome.record }),
    })
  }

  if (end && plan) {
    return (
      <>
        <ScreenHeader title={`קפיצה לשלב ${plan.nextStage}`} progress={1} />
        <main className="flex flex-1 flex-col pb-5">
          <JumpResult {...end} onPractice={onPractice} onClose={onClose} />
        </main>
      </>
    )
  }

  if (!plan) {
    return (
      <>
        <ScreenHeader title="מבחן קפיצה" onClose={onClose} closeLabel="חזרה" />
        <main className="flex flex-1 flex-col gap-5 pb-5">
          {stageJump ? (
            <Preview
              plan={stageJump}
              onStart={() => setPlan(stageJump)}
              onPractice={onPractice}
            />
          ) : (
            <p>זה השלב האחרון, ואין לאן לקפוץ. מכאן שומרים ונהנים.</p>
          )}
        </main>
      </>
    )
  }

  const trackId = plan.tracks[index]!.trackId
  return (
    <>
      <ScreenHeader
        title={`קפיצה לשלב ${plan.nextStage} · ${index + 1} מתוך ${plan.tracks.length}`}
        closeLabel="יציאה"
        onClose={onClose}
        progress={index / plan.tracks.length}
      />
      <main className="flex flex-1 flex-col pb-5">
        {trackId === 'letters_sounds' && (
          <LettersCheck onDone={(score) => finishPart({ letters_sounds: score })} />
        )}
        {trackId === 'vocabulary' && (
          <SemanticTrials
            plannedCount={PLANNED_TRIALS}
            isHeard={!hasScriptChecks(pack, snapshot.currentStage)}
            onDone={(vocabulary) => finishPart({ vocabulary })}
          />
        )}
        {trackId === 'patterns' && (
          <PatternsCheck
            nextStage={plan.nextStage}
            onDone={(patterns) => finishPart({ patterns })}
          />
        )}
        {trackId === 'reading' && <UnseenReading onDone={(reading) => finishPart({ reading })} />}
        {trackId === 'speaking' && (
          <SpeechStep
            title="דיבור חופשי"
            prompt={prompt}
            onDone={(speaking) => finishPart({ speaking })}
          />
        )}
      </main>
    </>
  )
}

function Preview({
  plan,
  onStart,
  onPractice,
}: {
  plan: StageJumpPlan
  onStart: () => void
  onPractice: (trackId: TrackId) => void
}) {
  const pack = useActivePack()
  const labels = packLabels(pack)
  const { nextStage, tracks, availability } = plan
  const { titleL1, summaryL1 } = pack.stages.find(({ stage }) => stage === nextStage)!
  const minutes = Math.ceil(tracks.reduce((sum, { trackId }) => sum + MINUTES[trackId], 0))
  const isPartial = tracks.length < pack.tracks.length

  return (
    <>
      <div>
        <h2 className="text-2xl font-bold">
          שלב {nextStage}: <MixedText isPlain>{titleL1}</MixedText>
        </h2>
        <p className="mt-1 text-muted"><MixedText>{summaryL1}</MixedText></p>
      </div>
      <section>
        <h3 className="font-bold">מה נבדוק</h3>
        <ul className="mt-1 divide-y divide-line">
          {tracks.map(({ trackId, fromLevel, requiredLevel }) => (
            <li key={trackId} data-track={trackId} className="py-3">
              <p className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">{pack.coachCopy.assessment.testedTracks[trackId]}</span>
                <span className="shrink-0 text-sm text-muted tabular-nums">
                  רמה {fromLevel}
                  <span aria-hidden="true"> ← </span>
                  <span className="sr-only">, יעד </span>
                  {requiredLevel}
                </span>
              </p>
              <p className="text-sm text-muted">{partText(trackId, labels)}</p>
            </li>
          ))}
        </ul>
        {isPartial && (
          <p className="text-sm text-muted">מסלולים שכבר מוכנים לשלב הזה לא ייבדקו שוב.</p>
        )}
      </section>
      {availability.isAvailable ? (
        <>
          <p className="rounded-2xl bg-tint p-4">
            בערך {minutes} דקות. כל חלק שתעברו נשמר גם אם משהו אחר יישאר, ושום רמה לא יורדת.
            אם יוצאים באמצע, פשוט מתחילים בפעם אחרת.
          </p>
          <PrimaryButton className="mt-auto" onClick={onStart}>
            להתחיל
          </PrimaryButton>
        </>
      ) : (
        <>
          <div role="status" className="rounded-2xl bg-tint p-4">
            <p className="font-semibold">המבחן {jumpHint(plan, pack, new Date())}.</p>
            <p className="mt-1 text-sm">
              {availability.reason === 'cooldown'
                ? 'כך המבחן הבא יראה שינוי אמיתי, ולא רק ניסיון נוסף על אותן שאלות.'
                : 'את כל הסיפורים של הבדיקה ראיתם לאחרונה, וקריאה של טקסט מוכר לא מראה את הקצב האמיתי.'}
            </p>
          </div>
          {availability.reason === 'cooldown' && (
            <PrimaryButton
              className="mt-auto"
              onClick={() => onPractice(availability.practiceTracks[0]!)}
            >
              לתרגל {testedList(pack, availability.practiceTracks.slice(0, 1))} עכשיו
            </PrimaryButton>
          )}
        </>
      )}
    </>
  )
}

function JumpResult({
  outcome: { verdicts, hasPassed },
  before,
  after,
  onPractice,
  onClose,
}: {
  outcome: StageJumpOutcome
  before: ProgressionSnapshot
  after: ProgressionSnapshot
  onPractice: (trackId: TrackId) => void
  onClose: () => void
}) {
  const pack = useActivePack()
  const remaining = verdicts.filter(({ miss }) => miss !== null).map(({ trackId }) => trackId)
  const passedCount = verdicts.length - remaining.length

  return (
    <section className="flex flex-1 flex-col gap-4 pt-2">
      <div>
        <h2 className="text-xl font-bold">
          {hasPassed
            ? `הגעתם לשלב ${after.currentStage}`
            : passedCount > 0
              ? 'התקדמתם, ונשאר עוד קצת'
              : 'עכשיו ברור במה להתמקד'}
        </h2>
        <p className="mt-1 text-muted">
          {hasPassed ? (
            <MixedText isPlain>{after.officialStageDef.titleL1}</MixedText>
          ) : (
            `לשלב ${before.nextStage} נשאר: ${testedList(pack, remaining)}.${
                passedCount > 0 ? ' כל השאר כבר נשמר, ולא ייבדק שוב.' : ''
              }`
          )}
        </p>
      </div>
      <LevelChanges
        before={before}
        after={after}
        trackIds={verdicts.map(({ trackId }) => trackId)}
        misses={Object.fromEntries(verdicts.map(({ trackId, miss }) => [trackId, miss]))}
      />
      {hasPassed ? (
        <p className="text-sm text-muted">
          כל מה שכבר היה מעבר לשלב הזה נשאר שלכם.
        </p>
      ) : (
        <p className="rounded-2xl bg-tint p-4 text-sm">
          התרגול היומי יתמקד עכשיו במה שנשאר. אחרי סשן קצר אחד עליו, או מחר, אפשר לנסות שוב.
        </p>
      )}
      <div className="mt-auto flex flex-col gap-3">
        {!hasPassed && (
          <PrimaryButton onClick={() => onPractice(remaining[0]!)}>
            לתרגל {testedList(pack, remaining.slice(0, 1))} עכשיו
          </PrimaryButton>
        )}
        {hasPassed ? (
          <PrimaryButton onClick={onClose}>חזרה למסך ראשי</PrimaryButton>
        ) : (
          <SecondaryButton onClick={onClose}>חזרה למסך ראשי</SecondaryButton>
        )}
      </div>
    </section>
  )
}
