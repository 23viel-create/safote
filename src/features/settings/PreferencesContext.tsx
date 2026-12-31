import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  type Preferences,
  type ResolvedTheme,
  feedbackService,
  loadPreferences,
  savePreferences,
  storageService,
  themeService,
} from '../../platform'

interface PreferencesValue extends Preferences {
  /** The theme on screen. */
  resolvedTheme: ResolvedTheme
  /** Stored preferences have been read, or could not be. */
  isLoaded: boolean
  setTheme: (theme: Preferences['theme']) => void
  setSoundOn: (isSoundOn: boolean) => void
  setAdvancedMetricsMode: (isOn: boolean) => void
  setActivePairId: (pairId: string) => void
  setStoryIntroSkipped: (isSkipped: boolean) => void
  setSpeechCheckOnline: (isOnline: boolean) => void
}

const PreferencesContext = createContext<PreferencesValue | null>(null)

export function usePreferences(): PreferencesValue {
  const value = useContext(PreferencesContext)
  if (!value) throw new Error('usePreferences must be used inside PreferencesProvider')
  return value
}

const save = (changes: Partial<Preferences>) => {
  savePreferences(storageService.settings, changes).catch((error: unknown) =>
    console.error('Could not save a preference', error),
  )
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(() => ({
    theme: themeService.current(),
    isSoundOn: true,
    advancedMetricsMode: false,
    isStoryIntroSkipped: false,
    isSpeechCheckOnline: true,
    activePairId: null,
  }))
  const [isLoaded, setIsLoaded] = useState(false)
  const { theme, isSoundOn } = preferences
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light')

  useEffect(() => {
    let active = true
    loadPreferences(storageService.settings).then(
      (loaded) => {
        if (!active) return
        setPreferences(loaded)
        setIsLoaded(true)
      },
      // Without storage the defaults apply, and the app itself reports the problem.
      () => active && setIsLoaded(true),
    )
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const show = () => setResolvedTheme(themeService.apply(theme))
    show()
    return theme === 'system' ? themeService.subscribeToSystem(show) : undefined
  }, [theme])

  useEffect(() => {
    feedbackService.setSoundEnabled(isSoundOn)
  }, [isSoundOn])

  const setTheme = useCallback((next: Preferences['theme']) => {
    setPreferences((previous) => ({ ...previous, theme: next }))
    save({ theme: next })
  }, [])

  const setSoundOn = useCallback((next: boolean) => {
    // Also set right away, so that the tap that turns sound on or off already follows it.
    feedbackService.setSoundEnabled(next)
    setPreferences((previous) => ({ ...previous, isSoundOn: next }))
    save({ isSoundOn: next })
  }, [])

  const setAdvancedMetricsMode = useCallback((next: boolean) => {
    setPreferences((previous) => ({ ...previous, advancedMetricsMode: next }))
    save({ advancedMetricsMode: next })
  }, [])

  const setActivePairId = useCallback((next: string) => {
    setPreferences((previous) => ({ ...previous, activePairId: next }))
    save({ activePairId: next })
  }, [])

  const setStoryIntroSkipped = useCallback((next: boolean) => {
    setPreferences((previous) => ({ ...previous, isStoryIntroSkipped: next }))
    save({ isStoryIntroSkipped: next })
  }, [])

  const setSpeechCheckOnline = useCallback((next: boolean) => {
    setPreferences((previous) => ({ ...previous, isSpeechCheckOnline: next }))
    save({ isSpeechCheckOnline: next })
  }, [])

  const value = useMemo(
    () => ({
      ...preferences,
      resolvedTheme,
      isLoaded,
      setTheme,
      setSoundOn,
      setAdvancedMetricsMode,
      setActivePairId,
      setStoryIntroSkipped,
      setSpeechCheckOnline,
    }),
    [
      preferences,
      resolvedTheme,
      isLoaded,
      setTheme,
      setSoundOn,
      setAdvancedMetricsMode,
      setActivePairId,
      setStoryIntroSkipped,
      setSpeechCheckOnline,
    ],
  )
  return <PreferencesContext value={value}>{children}</PreferencesContext>
}
