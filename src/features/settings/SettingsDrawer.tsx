import { type FormEvent, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { type OfflineAudioStatus, type ThemePreference, offlineAudioService } from '../../platform'
import { useActivePack } from '../../components/ActivePackContext'
import { useLearner } from '../learner/LearnerContext'
import { usePreferences } from './PreferencesContext'
import { AdvancedModeSwitch } from './toggles'

const REASSURANCE = 'רמות שכבר השגתם לעולם לא יורדות.'

const THEMES: { id: ThemePreference; label: string }[] = [
  { id: 'system', label: 'לפי המכשיר' },
  { id: 'light', label: 'בהיר' },
  { id: 'dark', label: 'כהה' },
]

interface SettingsDrawerProps {
  /** Opens the diagnostic in place of the drawer. */
  onRediagnose: () => void
  onClose: () => void
}

export function SettingsDrawer({ onRediagnose, onClose }: SettingsDrawerProps) {
  const { ai, probes, setAiKey } = useLearner()
  const { theme, isSoundOn, setTheme, setSoundOn } = usePreferences()
  const [draft, setDraft] = useState('')
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const save = (event: FormEvent) => {
    event.preventDefault()
    setAiKey(draft.trim())
    setDraft('')
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="settings-heading"
      // Escape and the system's own close gestures arrive here.
      onClose={onClose}
      className="mx-auto mt-auto mb-0 max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-elevated p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink backdrop:bg-black/50"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="settings-heading" className="text-xl font-bold">
          הגדרות
        </h2>
        <button type="button" onClick={onClose} className="touch-target text-sm text-accent">
          סגירה
        </button>
      </div>
      <fieldset className="mt-3">
        <legend className="font-semibold">מראה</legend>
        <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-tint p-1">
          {THEMES.map(({ id, label }) => (
            <label
              key={id}
              className="touch-target grid cursor-pointer place-items-center rounded-lg text-sm transition-colors duration-140 has-checked:bg-elevated has-checked:font-semibold has-focus-visible:outline-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="theme"
                checked={theme === id}
                onChange={() => setTheme(id)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="touch-target mt-3 flex cursor-pointer items-center justify-between gap-3">
        <span>
          <span className="block font-semibold">צלילי ממשק</span>
          <span className="block text-sm text-muted">לא משפיע על ההקלטות של התרגול</span>
        </span>
        <input
          type="checkbox"
          checked={isSoundOn}
          onChange={(event) => setSoundOn(event.target.checked)}
          className="size-6 shrink-0 accent-(--accent)"
        />
      </label>
      <div className="mt-3">
        <AdvancedModeSwitch />
      </div>
      <div className="mt-4 border-t border-line pt-4">
        <SecondaryButton className="w-full" onClick={onRediagnose}>
          {probes.length > 0 ? 'אבחון מחדש (מקדם בלבד)' : 'אבחון פתיחה'}
        </SecondaryButton>
        <p className="mt-1.5 text-center text-sm text-muted">
          {REASSURANCE}
        </p>
      </div>
      <AudioSection />
      <h3 className="mt-5 border-t border-line pt-5 font-semibold">תוספות AI (לא חובה)</h3>
      <p className="mt-1 text-sm text-muted">
        הכול עובד גם בלי זה. עם מפתח <bdi lang="en">Gemini</bdi> אישי, אפשר לקבל עד
        שני תיקונים על סבב 1 בדיבור, וליצור קטעי קריאה בנושא שלכם. לשם כך ההקלטה והנושא נשלחים
        ל-<bdi lang="en">Google</bdi>. המפתח נשמר רק במכשיר הזה, בלי
        הצפנה.
      </p>
      {ai ? (
        <div className="mt-4 flex items-center justify-between gap-3">
          <p role="status">מפתח שמור במכשיר</p>
          <SecondaryButton onClick={() => setAiKey(null)}>למחוק את המפתח</SecondaryButton>
        </div>
      ) : (
        <form onSubmit={save} className="mt-4 flex flex-col gap-3">
          <label className="text-sm">
            מפתח אישי
            <input
              type="password"
              dir="ltr"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              className="mt-1 w-full rounded-xl border-2 border-edge bg-elevated px-4 py-3 focus:border-accent focus:outline-none"
            />
          </label>
          <PrimaryButton type="submit" disabled={draft.trim() === ''}>
            לשמור במכשיר
          </PrimaryButton>
        </form>
      )}
    </dialog>
  )
}

const OFFLINE_TEXT: Record<OfflineAudioStatus['state'], (status: OfflineAudioStatus) => string> = {
  idle: () => 'כל הקלטה נשמרת במכשיר אחרי שמשמיעים אותה בפעם הראשונה.',
  saving: ({ saved, total }) =>
    `ההקלטות של השפה הזו נשמרות ברקע לתרגול בלי רשת: ${saved} מתוך ${total}.`,
  ready: () => 'כל ההקלטות של השפה הזו שמורות במכשיר, גם לתרגול בלי רשת.',
  paused: ({ saved, total }) =>
    `${saved} מתוך ${total} הקלטות שמורות במכשיר. השאר יישמרו כשיהיה חיבור.`,
}

/** Where the recordings of the active language stand, and what they are. */
function AudioSection() {
  const { displayNameL1, uiCopy } = useActivePack()
  const { seed } = useLearner()
  const status = useSyncExternalStore(offlineAudioService.subscribe, offlineAudioService.getStatus)
  const hasDrafts = Object.values(seed.catalog).some(
    ({ audioUrl }) => seed.clipInfo?.(audioUrl)?.source === 'synthetic_placeholder',
  )
  return (
    <section className="mt-5 border-t border-line pt-5">
      <h3 className="font-semibold">הקלטות: {displayNameL1}</h3>
      {hasDrafts && uiCopy.draftAudioNoticeL1 && (
        <p data-draft-audio className="mt-2 rounded-2xl bg-tint p-4 text-sm leading-relaxed">
          {uiCopy.draftAudioNoticeL1}
        </p>
      )}
      <p className="mt-2 text-sm text-muted tabular-nums">{OFFLINE_TEXT[status.state](status)}</p>
    </section>
  )
}
