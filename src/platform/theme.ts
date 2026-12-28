import type { ResolvedTheme, ThemePreference, ThemeService } from './types'

/** Browser and status bar colors; the same as `--bg` in `index.css`. */
export const THEME_COLORS: Record<ResolvedTheme, string> = { light: '#f3eee4', dark: '#1b1e22' }

/**
 * IndexedDB cannot be read before the first paint, so a copy of the preference lives here for
 * the inline script in `index.html`. The stored setting remains the source of truth.
 */
export const THEME_MIRROR_KEY = 'safote-theme'

const PREFERENCES: readonly ThemePreference[] = ['system', 'light', 'dark']

export const isThemePreference = (value: unknown): value is ThemePreference =>
  PREFERENCES.includes(value as ThemePreference)

export const resolveTheme = (preference: ThemePreference, systemIsDark: boolean): ResolvedTheme =>
  preference === 'system' ? (systemIsDark ? 'dark' : 'light') : preference

const systemTheme = () => window.matchMedia('(prefers-color-scheme: dark)')

function readMirror(): ThemePreference {
  try {
    const value = localStorage.getItem(THEME_MIRROR_KEY)
    return isThemePreference(value) ? value : 'system'
  } catch {
    return 'system' // Storage is blocked.
  }
}

export const webTheme: ThemeService = {
  current: readMirror,
  apply(preference) {
    const theme = resolveTheme(preference, systemTheme().matches)
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', THEME_COLORS[theme])
    try {
      localStorage.setItem(THEME_MIRROR_KEY, preference)
    } catch {
      // Only the first paint after a reload depends on the copy.
    }
    return theme
  },
  subscribeToSystem(listener) {
    const query = systemTheme()
    query.addEventListener('change', listener)
    return () => query.removeEventListener('change', listener)
  },
}
