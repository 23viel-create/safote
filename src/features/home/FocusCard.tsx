import { useId, useState } from 'react'
import { MixedText } from '../../components/MixedText'
import { IconButton, PrimaryButton, SecondaryButton } from '../../components/buttons'
import { Icon } from '../../components/icons'
import type { DailyPlan } from '../../engine/conductor'
import type { SessionMode } from '../../engine/types'

// Ranges use a hyphen: an en dash would display reversed (2–1) in RTL text.
const DURATIONS: { mode: SessionMode; label: string }[] = [
  { mode: 'micro', label: '1-2 דק׳' },
  { mode: 'receptive_only', label: '5-7 דק׳' },
  { mode: 'full', label: '12-15 דק׳' },
]

const NOTES: Record<SessionMode, string> = {
  micro: 'כמה פריטים, וזהו.',
  receptive_only: 'קריאה והאזנה בלבד, בלי מאמץ.',
  full: 'הסבב המלא, עד לדיבור חופשי.',
}

interface FocusCardProps {
  plan: DailyPlan
  /** Preselected duration. */
  initialMode: SessionMode
  onStart: (mode: SessionMode) => void
  onMeasure: () => void
  /** Invitation to a check that is due but is not today's focus. */
  probeInvitation: string | null
}

/** Today's focus and why, for as much time as there is today. */
export function FocusCard({
  plan,
  initialMode,
  onStart,
  onMeasure,
  probeInvitation,
}: FocusCardProps) {
  const [mode, setMode] = useState(initialMode)
  const isProbeDay = plan.focus === 'probe'
  const start = () => onStart(mode)
  const [isExplained, setIsExplained] = useState(false)
  const reasonId = useId()

  return (
    <section aria-labelledby="focus-heading" className="card rounded-3xl p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-lang">המיקוד של היום</p>
          <h2 id="focus-heading" className="mt-1 text-2xl leading-tight font-bold">
            <MixedText>{plan.headlineL1}</MixedText>
          </h2>
        </div>
        <IconButton
          aria-label="למה דווקא זה היום"
          aria-expanded={isExplained}
          aria-controls={reasonId}
          onClick={() => setIsExplained(!isExplained)}
          className="-me-3 -mt-2 shrink-0 aria-expanded:text-lang"
        >
          <Icon name="info" />
        </IconButton>
      </div>
      <p id={reasonId} hidden={!isExplained} className="animate-enter mt-2 text-muted">
        {plan.rationaleL1}
      </p>
      {isProbeDay && (
        <PrimaryButton className="mt-3 w-full" onClick={onMeasure}>
          להתחיל את הבדיקה
        </PrimaryButton>
      )}

      <fieldset className="mt-5">
        <legend className="text-sm text-muted">
          {isProbeDay ? 'או סשן רגיל:' : 'כמה זמן יש היום?'}
        </legend>
        <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl bg-canvas p-1">
          {DURATIONS.map(({ mode: id, label }) => (
            <label
              key={id}
              className="touch-target grid cursor-pointer place-items-center rounded-lg text-sm transition-colors duration-140 has-checked:bg-elevated has-checked:font-semibold has-checked:ring-1 has-checked:ring-accent has-focus-visible:outline-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="duration"
                checked={mode === id}
                onChange={() => setMode(id)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {/* All previews share one place, so switching never moves the button below. */}
      <div className="mt-3 grid *:col-start-1 *:row-start-1">
        {DURATIONS.map(({ mode: id }) => (
          <div key={id} className={id === mode ? 'animate-enter' : 'invisible'}>
            <ol aria-label="מה בסשן" className="flex flex-wrap gap-1.5 text-sm">
              {plan.sessions[id].steps.map(({ kind, labelL1 }) => (
                <li key={kind} className="rounded-full bg-canvas px-2.5 py-0.5">
                  {labelL1}
                </li>
              ))}
            </ol>
            <p className="mt-1.5 text-sm text-muted">{NOTES[id]}</p>
          </div>
        ))}
      </div>

      {isProbeDay ? (
        <SecondaryButton className="mt-3 w-full" onClick={start}>
          לסשן רגיל
        </SecondaryButton>
      ) : (
        <PrimaryButton className="mt-3 w-full" onClick={start}>
          להתחיל
        </PrimaryButton>
      )}
      {probeInvitation && !isProbeDay && (
        <button
          type="button"
          onClick={onMeasure}
          className="touch-target focus-ring mt-1 -mb-2 w-full text-sm text-accent"
        >
          {probeInvitation}
        </button>
      )}
    </section>
  )
}
