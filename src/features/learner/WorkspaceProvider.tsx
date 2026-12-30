import { type CSSProperties, type ReactNode, useEffect, useState } from 'react'
import { ActivePackContext } from '../../components/ActivePackContext'
import { TargetText } from '../../components/TargetText'
import { DEFAULT_PAIR_ID, type LoadedLanguage, hasLanguagePack, languageInfo, loadPack } from '../../languages'
import { offlineAudioService } from '../../platform'
import { usePreferences } from '../settings/PreferencesContext'
import { LearnerProvider } from './LearnerContext'

interface WorkspaceProviderProps {
  children: ReactNode
  loading: ReactNode
  /** Shown when local storage is unavailable. */
  failure: ReactNode
  /** Shown when the file of the language cannot be read, as after an update of the app. */
  packFailure: ReactNode
}

/**
 * The personal workspace of the active language pair. The key makes React discard everything
 * below on a switch, so no state of one language can reach another.
 */
export function WorkspaceProvider({ packFailure, ...props }: WorkspaceProviderProps) {
  const { isLoaded, activePairId, setActivePairId } = usePreferences()
  const pairId =
    activePairId !== null && hasLanguagePack(activePairId) ? activePairId : DEFAULT_PAIR_ID

  useEffect(() => {
    if (isLoaded && activePairId !== pairId) setActivePairId(pairId)
  }, [isLoaded, activePairId, pairId, setActivePairId])

  useEffect(() => {
    if (!isLoaded) return
    const stop = offlineAudioService.prepare(pairId)
    return () => stop()
  }, [isLoaded, pairId])

  const [language, setLanguage] = useState<LoadedLanguage | null>(null)
  const [failedPairId, setFailedPairId] = useState<string | null>(null)
  useEffect(() => {
    if (!isLoaded) return
    let isCurrent = true
    loadPack(pairId).then(
      (loaded) => {
        if (isCurrent) setLanguage(loaded)
      },
      (error: unknown) => {
        console.warn(`Could not load the language "${pairId}"`, error)
        if (isCurrent) setFailedPairId(pairId)
      },
    )
    return () => {
      isCurrent = false
    }
  }, [isLoaded, pairId])

  if (failedPairId === pairId) return packFailure
  // Until the chosen language is there, nothing of the previous one stays in view.
  if (language?.pack.pairId !== pairId) return props.loading
  const { pack, seed } = language
  const { light, dark } = languageInfo(pairId)!.accentColor
  return (
    <ActivePackContext value={pack}>
      {pack.targetFontClass && (
        // Loads the bundled font at once, so that no word changes its face on first sight.
        <div aria-hidden="true" className="pointer-events-none fixed opacity-0">
          <TargetText>{pack.scriptSystem.symbols[0]?.glyph}</TargetText>
        </div>
      )}
      <div
        className="language-accent contents"
        style={{ '--lang-light': light, '--lang-dark': dark } as CSSProperties}
      >
        <LearnerProvider key={pairId} seed={seed} {...props} />
      </div>
    </ActivePackContext>
  )
}
