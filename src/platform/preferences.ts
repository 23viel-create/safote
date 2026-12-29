import { isThemePreference } from './theme'
import type { SettingsRepository, ThemePreference } from './types'

/** Preferences of the device's user, shared by all language pairs. */
export interface Preferences {
  theme: ThemePreference
  /** Interface sounds only; lesson audio is never muted. */
  isSoundOn: boolean
  /** Shows raw metrics and thresholds next to the plain-language ones. */
  advancedMetricsMode: boolean
  /** The language workspace in use; `null` until one was chosen. */
  activePairId: string | null
}

const THEME_KEY = 'theme'
const SOUND_KEY = 'isSoundOn'
const ADVANCED_KEY = 'advancedMetricsMode'
const PAIR_KEY = 'activePairId'

export async function loadPreferences(settings: SettingsRepository): Promise<Preferences> {
  const [theme, isSoundOn, advancedMetricsMode, activePairId] = await Promise.all([
    settings.get<unknown>(THEME_KEY),
    settings.get<unknown>(SOUND_KEY),
    settings.get<unknown>(ADVANCED_KEY),
    settings.get<unknown>(PAIR_KEY),
  ])
  return {
    theme: isThemePreference(theme) ? theme : 'system',
    isSoundOn: typeof isSoundOn === 'boolean' ? isSoundOn : true,
    advancedMetricsMode: advancedMetricsMode === true,
    activePairId: typeof activePairId === 'string' ? activePairId : null,
  }
}

export async function savePreferences(
  settings: SettingsRepository,
  changes: Partial<Preferences>,
): Promise<void> {
  if (changes.theme !== undefined) await settings.set(THEME_KEY, changes.theme)
  if (changes.isSoundOn !== undefined) await settings.set(SOUND_KEY, changes.isSoundOn)
  if (changes.advancedMetricsMode !== undefined) {
    await settings.set(ADVANCED_KEY, changes.advancedMetricsMode)
  }
  if (changes.activePairId) await settings.set(PAIR_KEY, changes.activePairId)
}
