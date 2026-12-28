import { useActivePack } from '../../components/ActivePackContext'
import { IconButton, PrimaryButton } from '../../components/buttons'
import { Icon } from '../../components/icons'
import { getProbeStatus } from '../../engine/probeSchedule'
import { useLearner } from '../learner/LearnerContext'
import type { Launch } from '../session/SessionScreen'
import { SoundToggle, ThemeToggle } from '../settings/toggles'
import { CapabilityOdometer } from './CapabilityOdometer'

// Ranges use a hyphen: an en dash would display reversed (2–1) in RTL text.
const SESSIONS: { launch: Launch; title: string; time: string; detail: string }[] = [
  {
    launch: { mode: 'micro' },
    title: 'יש לי רגע',
    time: '1-2 דק׳',
    detail: 'כמה מילים וצלילים',
  },
  {
    launch: { mode: 'receptive_only' },
    title: 'יום רגוע',
    time: '5-7 דק׳',
    detail: 'סיפור קצר, קריאה והאזנה בלבד',
  },
  {
    launch: { mode: 'full' },
    title: 'סשן מלא',
    time: '12-15 דק׳',
    detail: 'חימום, סיפור, חזרה בקול ודיבור',
  },
]

const FOCUSED: { focus: NonNullable<Launch['focus']>; title: string }[] = [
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
  const pack = useActivePack()
  const { seed, hasSaveError, ai, probes } = useLearner()
  const { kind, isDue } = getProbeStatus(probes, new Date())

  return (
    <>
      <header className="flex min-h-16 items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="text-lg leading-tight font-bold">
            שפות — <bdi lang="en">Safote</bdi>
          </h1>
          <p className="text-sm text-muted">{pack.displayNameL1}</p>
        </div>
        <div className="-me-3 flex shrink-0">
          <SoundToggle />
          <ThemeToggle />
          <IconButton aria-label="הגדרות" onClick={onOpenSettings}>
            <Icon name="settings" />
          </IconButton>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-6 pt-3 pb-4">
        <button
          type="button"
          aria-labelledby="dashboard-label"
          onClick={onOpenDashboard}
          className="pressable focus-ring -mx-2 rounded-xl px-2 py-2 text-start active:bg-tint"
        >
          <span className="mb-3 flex items-baseline justify-between gap-3 font-semibold">
            <span id="dashboard-label">ההתקדמות שלי</span>
            <span className="text-sm font-normal text-accent">לפרטים</span>
          </span>
          <CapabilityOdometer isCompact />
        </button>

        {isDue && (
          <section className="rounded-2xl bg-tint p-4">
            <h2 className="font-semibold">
              {kind === 'baseline' ? 'בדיקת פתיחה, מתי שנוח' : 'אפשר לבדוק מה השתנה'}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {kind === 'baseline'
                ? 'חמש דקות שמתאימות את המילים הראשונות ומראות בהמשך מה השתנה.'
                : 'עבר לפחות שבוע מהבדיקה האחרונה. חמש דקות: קריאה, החלטות מהירות וסיכום בקול.'}
            </p>
            <PrimaryButton className="mt-3" onClick={onMeasure}>
              {kind === 'baseline' ? 'לבדיקת הפתיחה' : 'לבדיקה השבועית'}
            </PrimaryButton>
          </section>
        )}

        <section aria-labelledby="sessions-heading" className="mt-auto">
          <h2 id="sessions-heading" className="mb-3 text-xl font-bold">
            כמה כוח יש היום?
          </h2>
          <div className="flex flex-col gap-3">
            {SESSIONS.map(({ launch, title, time, detail }) => (
              <button
                key={launch.mode}
                type="button"
                onClick={() => onLaunch(launch)}
                className="pressable focus-ring min-h-22 rounded-2xl border border-line bg-surface px-5 py-4 text-start active:bg-tint"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-lg font-semibold">{title}</span>
                  <span className="text-sm text-accent">{time}</span>
                </span>
                <span className="mt-1 block text-sm text-muted">{detail}</span>
              </button>
            ))}
          </div>
        </section>

        <details>
          <summary className="touch-target flex cursor-pointer items-center text-sm text-accent">
            תרגול ממוקד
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
