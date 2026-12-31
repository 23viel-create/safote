import { isThemePreference } from './theme'
import type { SettingsRepository, ThemePreference } from './types'

/** Preferences of the device's user, shared by all language pairs. */
export interface Preferences {
  theme: ThemePreference
  /** Interface sounds only; lesson audio is never muted. */
  isSoundOn: boolean
  /** Shows raw metrics and thresholds next to the plain-language ones. */
  advancedMetricsMode: boolean
  /** Leaves out the card before a story that explains why it is read three times. */
  isStoryIntroSkipped: boolean
  /** Speech may be checked by the recognizer of the browser, which works in its maker's cloud. */
  isSpeechCheckOnline: boolean
  /** The language workspace in use; `null` until one was chosen. */
  activePairId: string | null
}

const THEME_KEY = 'theme'
const SOUND_KEY = 'isSoundOn'
const ADVANCED_KEY = 'advancedMetricsMode'
const STORY_INTRO_KEY = 'isStoryIntroSkipped'
const SPEECH_CHECK_KEY = 'isSpeechCheckOnline'
const PAIR_KEY = 'activePairId'

export async function loadPreferences(settings: SettingsRepository): Promise<Preferences> {
  const [theme, isSoundOn, advancedMetricsMode, isStoryIntroSkipped, isSpeechCheckOnline, activePairId] =
    await Promise.all([
    settings.get<unknown>(THEME_KEY),
    settings.get<unknown>(SOUND_KEY),
    settings.get<unknown>(ADVANCED_KEY),
    settings.get<unknown>(STORY_INTRO_KEY),
    settings.get<unknown>(SPEECH_CHECK_KEY),
    settings.get<unknown>(PAIR_KEY),
  ])
  return {
    theme: isThemePreference(theme) ? theme : 'system',
    isSoundOn: typeof isSoundOn === 'boolean' ? isSoundOn : true,
    advancedMetricsMode: advancedMetricsMode === true,
    isStoryIntroSkipped: isStoryIntroSkipped === true,
    isSpeechCheckOnline: isSpeechCheckOnline !== false,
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
  if (changes.isStoryIntroSkipped !== undefined) {
    await settings.set(STORY_INTRO_KEY, changes.isStoryIntroSkipped)
  }
  if (changes.isSpeechCheckOnline !== undefined) {
    await settings.set(SPEECH_CHECK_KEY, changes.isSpeechCheckOnline)
  }
  if (changes.activePairId) await settings.set(PAIR_KEY, changes.activePairId)
}
