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
