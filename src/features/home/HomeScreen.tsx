import { IconButton } from '../../components/buttons'
import { Icon } from '../../components/icons'
import { getProbeStatus } from '../../engine/probeSchedule'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { LevelCard } from '../level/LevelCard'
import type { Launch } from '../session/SessionScreen'
import { SoundToggle, ThemeToggle } from '../settings/toggles'
import { FocusCard } from './FocusCard'
import { WorkspacePicker } from './WorkspacePicker'

const FOCUSED: { focus: NonNullable<Launch['focus']>; title: string }[] = [
  { focus: 'patterns', title: 'בניית משפטים' },
  { focus: 'intro', title: 'מילים חדשות' },
  { focus: 'orthographic', title: 'השלמת אותיות' },
  { focus: 'semantic', title: 'החלטה מהירה' },
  { focus: 'hvpt', title: 'הבחנה בין צלילים' },
  { focus: 'reading', title: 'קריאה חוזרת' },
  { focus: 'shadowing', title: 'חזרה בקול' },
  { focus: 'speaking', title: 'דיבור בסבבים' },
]

interface HomeScreenProps {
  onLaunch: (launch: Launch) => void
  /** Opens the diagnostic, or the weekly probe once there is a baseline. */
  onMeasure: () => void
  onOpenDashboard: () => void
  onOpenCustomPassages: () => void
  onOpenSettings: () => void
}

export function HomeScreen({
  onLaunch,
  onMeasure,
  onOpenDashboard,
  onOpenCustomPassages,
  onOpenSettings,
}: HomeScreenProps) {
  const { seed, hasSaveError, ai, probes, sessionLogs } = useLearner()
  const { snapshot, plan } = useCoach()
  const { kind, isDue } = getProbeStatus(probes, new Date())

  return (
    <>
      <header className="flex min-h-18 items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="text-lg leading-tight font-bold">
            שפות — <bdi lang="en">Safote</bdi>
          </h1>
          <WorkspacePicker />
        </div>
        <div className="-me-3 flex shrink-0">
          <SoundToggle />
          <ThemeToggle />
          <IconButton aria-label="הגדרות" onClick={onOpenSettings}>
            <Icon name="settings" />
          </IconButton>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-4 pt-2 pb-4">
        <LevelCard snapshot={snapshot} onOpenDetails={onOpenDashboard} />
        <FocusCard
          plan={plan}
          initialMode={sessionLogs.at(-1)?.mode ?? 'micro'}
          onStart={(mode) => onLaunch({ mode })}
          onMeasure={onMeasure}
          probeInvitation={
            !isDue
              ? null
              : kind === 'baseline'
                ? 'מתי שנוח: בדיקת פתיחה, חמש דקות'
                : 'הגיע הזמן גם לבדיקה השבועית'
          }
        />

        <details>
          <summary className="touch-target focus-ring flex cursor-pointer items-center text-sm text-accent">
            תרגול ממוקד חופשי
          </summary>
          <ul className="divide-y divide-line">
            {FOCUSED.map(({ focus, title }) => (
              <li key={focus}>
                <button
                  type="button"
                  className="touch-target w-full text-start"
                  onClick={() =>
                    onLaunch({ mode: focus === 'reading' ? 'receptive_only' : 'micro', focus })
                  }
                >
                  {title}
                </button>
              </li>
            ))}
            <li>
              <button type="button" className="touch-target w-full text-start" onClick={onMeasure}>
                {kind === 'baseline' ? 'בדיקת פתיחה' : 'בדיקה שבועית'}
              </button>
            </li>
            <li>
              <button
                type="button"
                className="touch-target w-full text-start"
                onClick={onOpenCustomPassages}
              >
                קטע קריאה מותאם
                {!ai && (
                  <span className="block text-sm text-muted">זמין עם מפתח אישי בהגדרות</span>
                )}
              </button>
            </li>
          </ul>
        </details>
      </main>

      <footer className="border-t border-line py-4 text-sm text-muted">
        {hasSaveError && (
          <p role="alert" className="text-warn">
            חלק מההתקדמות לא נשמר. בדקו שיש מקום פנוי במכשיר.
          </p>
        )}
        {seed.audioSource === 'placeholder' && <p>ההקלטות זמניות: צלילים במקום דיבור.</p>}
        <p>{ai ? 'תוספות AI פעילות, עם מפתח אישי' : 'מצב אופליין פעיל (ללא מפתח AI)'}</p>
      </footer>
    </>
  )
}
