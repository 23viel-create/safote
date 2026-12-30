import { useActivePack } from '../../components/ActivePackContext'
import { hasScriptChecks } from '../../engine/conductor'
import { getProbeStatus } from '../../engine/probeSchedule'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import type { Launch } from '../session/SessionScreen'
import { useScrollToTop } from '../shared/useScrollToTop'
import { FocusCard } from './FocusCard'
import { PracticeShelf } from './PracticeShelf'

interface HomeScreenProps {
  onLaunch: (launch: Launch) => void
  /** Opens the diagnostic, or the weekly probe once there is a baseline. */
  onMeasure: () => void
  onOpenCustomPassages: () => void
}

/** Practice first: today's session, and below it single exercises. Progress is on the personal tab. */
export function HomeScreen({
  onLaunch,
  onMeasure,
  onOpenCustomPassages,
}: HomeScreenProps) {
  const pack = useActivePack()
  const { seed, hasSaveError, ai, probes, sessionLogs } = useLearner()
  const { snapshot, plan } = useCoach()
  const { kind, isDue } = getProbeStatus(probes, new Date())
  const { currentStage } = snapshot
  useScrollToTop('home')

  return (
    <>
      <h1 className="sr-only">מסך ראשי</h1>
      <main className="flex flex-1 flex-col gap-7 pb-6">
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
