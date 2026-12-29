import { useActivePack } from '../../components/ActivePackContext'
import { IconButton } from '../../components/buttons'
import { Icon } from '../../components/icons'
import { hasScriptChecks } from '../../engine/conductor'
import { isFoundationDone } from '../../engine/foundations'
import { isLetterDone } from '../../engine/letters'
import { isDialogue, openPassages } from '../../engine/passageOrder'
import { getProbeStatus } from '../../engine/probeSchedule'
import type { TrackId } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { StageCard } from '../progress/StageCard'
import type { Launch } from '../session/SessionScreen'
import { SoundToggle, ThemeToggle } from '../settings/toggles'
import { isReadyToSpell } from '../warmup/buildDrillSteps'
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
  onOpenTrack: (trackId: TrackId) => void
  onOpenLetters: () => void
  onOpenFoundations: () => void
  onOpenStageJump: () => void
  onOpenCustomPassages: () => void
  onOpenSettings: () => void
}

export function HomeScreen({
  onLaunch,
  onMeasure,
  onOpenDashboard,
  onOpenTrack,
  onOpenLetters,
  onOpenFoundations,
  onOpenStageJump,
  onOpenCustomPassages,
  onOpenSettings,
}: HomeScreenProps) {
  const pack = useActivePack()
  const { scriptSystem } = pack
  const { seed, units, passages, foundations, letters, hasSaveError, ai, probes, sessionLogs } = useLearner()
  const { snapshot, plan, stageJump } = useCoach()
  const { kind, isDue } = getProbeStatus(probes, new Date())

  const isTalkFirst = openPassages(passages, snapshot.currentStage, 'reading').every(isDialogue)
  const focused = FOCUSED.filter(
    ({ focus }) =>
      focus !== 'orthographic' || units.some((unit) => isReadyToSpell({ pack, letters }, unit)),
  ).map(({ focus, title }) => ({
    focus,
    title: (focus === 'reading' && isTalkFirst && pack.coachCopy.stepLabels.dialogue) || title,
  }))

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
        <StageCard
          snapshot={snapshot}
          onOpenTrack={onOpenTrack}
          onOpenDetails={onOpenDashboard}
          jump={stageJump && { plan: stageJump, onOpen: onOpenStageJump }}
        />
        <FocusCard
          plan={plan}
          initialMode={sessionLogs.at(-1)?.mode ?? 'micro'}
          onStart={(mode) => onLaunch({ mode })}
          onMeasure={onMeasure}
          probeInvitation={
            !isDue || !hasScriptChecks(pack, snapshot.currentStage)
              ? null
              : kind === 'baseline'
                ? 'מתי שנוח: בדיקת פתיחה, חמש דקות'
                : 'הגיע הזמן גם לבדיקה השבועית'
          }
        />

        <nav aria-label="אזורי הלימוד" className="grid grid-cols-3 gap-2">
          <NavTile
            title="אותיות"
            detail={`${letters.filter(isLetterDone).length} מתוך ${scriptSystem.symbols.length}`}
            onOpen={onOpenLetters}
          />
          <NavTile
            title="יסודות ומבנה"
            detail={`${foundations.filter(isFoundationDone).length} מתוך ${seed.foundations.length}`}
            onOpen={onOpenFoundations}
          />
          <NavTile title="ההתקדמות שלי" detail={`שלב ${snapshot.currentStage}`} onOpen={onOpenDashboard} />
        </nav>

        <details>
          <summary className="touch-target focus-ring flex cursor-pointer items-center text-sm text-accent">
            תרגול ממוקד חופשי
          </summary>
          <ul className="divide-y divide-line">
            {focused.map(({ focus, title }) => (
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

function NavTile({
  title,
  detail,
  onOpen,
}: {
  title: string
  detail: string
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="touch-target pressable focus-ring flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border border-line bg-surface px-1 py-3 text-center active:bg-tint"
    >
      <span className="leading-tight font-semibold">{title}</span>
      <span className="text-sm text-muted tabular-nums">{detail}</span>
    </button>
  )
}
