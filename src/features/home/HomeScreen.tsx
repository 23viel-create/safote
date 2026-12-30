import { useActivePack } from '../../components/ActivePackContext'
import { MixedText } from '../../components/MixedText'
import { IconButton } from '../../components/buttons'
import { Icon } from '../../components/icons'
import { hasScriptChecks } from '../../engine/conductor'
import { getProbeStatus } from '../../engine/probeSchedule'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import type { Launch } from '../session/SessionScreen'
import { useScrollToTop } from '../shared/useScrollToTop'
import { shortStageTitle } from '../progress/format'
import { FocusCard } from './FocusCard'
import { PracticeShelf } from './PracticeShelf'
import { WorkspacePicker } from './WorkspacePicker'

interface HomeScreenProps {
  onLaunch: (launch: Launch) => void
  /** Opens the diagnostic, or the weekly probe once there is a baseline. */
  onMeasure: () => void
  onOpenProgress: () => void
  onOpenCustomPassages: () => void
  onOpenSettings: () => void
}

/** Practice first: today's session, and below it single exercises. Progress has its own tab. */
export function HomeScreen({
  onLaunch,
  onMeasure,
  onOpenProgress,
  onOpenCustomPassages,
  onOpenSettings,
}: HomeScreenProps) {
  const pack = useActivePack()
  const { seed, hasSaveError, ai, probes, sessionLogs } = useLearner()
  const { snapshot, plan } = useCoach()
  const { kind, isDue } = getProbeStatus(probes, new Date())
  const { currentStage, officialStageDef } = snapshot
  useScrollToTop('home')

  return (
    <>
      <header className="flex h-16 items-center gap-2 max-[359px]:gap-1">
        <h1 className="sr-only">תרגול</h1>
        <WorkspacePicker />
        <button
          type="button"
          onClick={onOpenProgress}
          className="touch-target pressable focus-ring min-w-0 flex-1 rounded-xl px-2 text-start max-[359px]:px-1 active:bg-tint"
        >
          <span className="block truncate text-sm leading-tight font-semibold tabular-nums max-[359px]:text-xs">
            שלב {currentStage} מתוך {pack.stages.length}
          </span>
          <span className="block truncate text-xs text-muted">
            <MixedText isPlain>{shortStageTitle(officialStageDef.titleL1)}</MixedText>
          </span>
          <span className="sr-only">, להתקדמות שלי</span>
        </button>
        <IconButton aria-label="הגדרות" onClick={onOpenSettings} className="-me-3 shrink-0">
          <Icon name="settings" />
        </IconButton>
      </header>

      <main className="flex flex-1 flex-col gap-5 pb-4">
        {hasSaveError && (
          <p role="alert" className="text-sm text-warn">
            חלק מההתקדמות לא נשמר. בדקו שיש מקום פנוי במכשיר.
          </p>
        )}
        <FocusCard
          plan={plan}
          initialMode={sessionLogs.at(-1)?.mode ?? 'micro'}
          onStart={(mode) => onLaunch({ mode })}
          onMeasure={onMeasure}
          probeInvitation={
            !isDue || !hasScriptChecks(pack, currentStage)
              ? null
              : kind === 'baseline'
                ? 'מתי שנוח: בדיקת פתיחה, חמש דקות'
                : 'הגיע הזמן גם לבדיקה השבועית'
          }
        />
        <PracticeShelf
          onLaunch={onLaunch}
          onMeasure={onMeasure}
          onOpenCustomPassages={onOpenCustomPassages}
        />
        <footer className="mt-auto text-sm text-muted">
          {seed.audioSource === 'placeholder' && <p>ההקלטות זמניות: צלילים במקום דיבור.</p>}
          <p>{ai ? 'תוספות AI פעילות, עם מפתח אישי' : 'מצב אופליין פעיל (ללא מפתח AI)'}</p>
        </footer>
      </main>
    </>
  )
}
