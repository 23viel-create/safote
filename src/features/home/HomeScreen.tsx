import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton } from '../../components/buttons'
import { getProbeStatus } from '../../engine/probeSchedule'
import { useLearner } from '../learner/LearnerContext'
import type { Launch } from '../session/SessionScreen'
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
      <header className="flex flex-wrap items-center justify-between gap-3 py-5">
        <h1 className="text-xl font-bold">
          שפות — <bdi lang="en">Safote</bdi>
        </h1>
        <span className="rounded-full bg-tint px-3 py-1 text-sm text-accent">
          {pack.displayNameL1}
        </span>
      </header>

      <main className="flex flex-1 flex-col gap-7 pb-6">
        <div>
          <CapabilityOdometer />
          <button
            type="button"
            onClick={onOpenDashboard}
            className="touch-target mt-1 -mb-3 text-sm text-accent"
          >
            ההתקדמות שלי
          </button>
        </div>

        {isDue && (
          <section className="rounded-2xl bg-tint p-5">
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

        <section aria-labelledby="sessions-heading">
          <h2 id="sessions-heading" className="mb-3 font-semibold">
            כמה כוח יש היום?
          </h2>
          <div className="flex flex-col gap-3">
            {SESSIONS.map(({ launch, title, time, detail }) => (
              <button
                key={launch.mode}
                type="button"
                onClick={() => onLaunch(launch)}
                className="rounded-2xl border border-line px-5 py-4 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:bg-tint"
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
          <p role="alert" className="text-alert">
            חלק מההתקדמות לא נשמר. בדקו שיש מקום פנוי במכשיר.
          </p>
        )}
        {seed.audioSource === 'placeholder' && <p>ההקלטות זמניות: צלילים במקום דיבור.</p>}
        <div className="flex items-center justify-between gap-3">
          <p>{ai ? 'תוספות AI פעילות, עם מפתח אישי' : 'מצב אופליין פעיל (ללא מפתח AI)'}</p>
          <button type="button" onClick={onOpenSettings} className="touch-target text-accent">
            הגדרות
          </button>
        </div>
      </footer>
    </>
  )
}
