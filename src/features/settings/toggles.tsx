import { IconButton } from '../../components/buttons'
import { Icon } from '../../components/icons'
import { usePreferences } from './PreferencesContext'

export function SoundToggle() {
  const { isSoundOn, setSoundOn } = usePreferences()
  return (
    <IconButton
      aria-label="צלילי ממשק"
      aria-pressed={isSoundOn}
      onClick={() => setSoundOn(!isSoundOn)}
    >
      <Icon name={isSoundOn ? 'soundOn' : 'soundOff'} />
    </IconButton>
  )
}

/** Switches between the two looks. Following the system is a choice in the settings. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = usePreferences()
  const isDark = resolvedTheme === 'dark'
  return (
    <IconButton
      aria-label={isDark ? 'מעבר למראה בהיר' : 'מעבר למראה כהה'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      <Icon name={isDark ? 'sun' : 'moon'} />
    </IconButton>
  )
}

/** One switch, shown in the settings and at the top of the dashboard. */
export function AdvancedModeSwitch() {
  const { advancedMetricsMode, setAdvancedMetricsMode } = usePreferences()
  return (
    <label className="touch-target flex cursor-pointer items-center justify-between gap-3">
      <span>
        <span className="block font-semibold">מצב מתקדם (נתונים יבשים)</span>
        <span className="block text-sm text-muted">מדדים גולמיים וספים מדויקים</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={advancedMetricsMode}
        onChange={(event) => setAdvancedMetricsMode(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-7 w-12 shrink-0 rounded-full border-2 border-edge bg-elevated outline-offset-2 transition-colors duration-140 peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-accent after:absolute after:start-1 after:top-1 after:size-4 after:rounded-full after:bg-edge after:transition-transform after:duration-140 peer-checked:after:translate-x-5 peer-checked:after:bg-on-accent rtl:peer-checked:after:-translate-x-5"
      />
    </label>
  )
}
