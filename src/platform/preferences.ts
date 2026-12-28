import { isThemePreference } from './theme'
import type { SettingsRepository, ThemePreference } from './types'

/** Preferences of the device's user, shared by all language pairs. */
export interface Preferences {
  theme: ThemePreference
  /** Interface sounds only; lesson audio is never muted. */
  isSoundOn: boolean
}

const THEME_KEY = 'theme'
const SOUND_KEY = 'isSoundOn'

export async function loadPreferences(settings: SettingsRepository): Promise<Preferences> {
  const [theme, isSoundOn] = await Promise.all([
    settings.get<unknown>(THEME_KEY),
    settings.get<unknown>(SOUND_KEY),
  ])
  return {
    theme: isThemePreference(theme) ? theme : 'system',
    isSoundOn: typeof isSoundOn === 'boolean' ? isSoundOn : true,
  }
}

export async function savePreferences(
  settings: SettingsRepository,
  changes: Partial<Preferences>,
): Promise<void> {
  if (changes.theme !== undefined) await settings.set(THEME_KEY, changes.theme)
  if (changes.isSoundOn !== undefined) await settings.set(SOUND_KEY, changes.isSoundOn)
}
