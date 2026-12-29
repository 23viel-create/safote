import { type ReactNode, useEffect } from 'react'
import { ActivePackContext } from '../../components/ActivePackContext'
import { TargetText } from '../../components/TargetText'
import { DEFAULT_PAIR_ID, getLanguagePack, hasLanguagePack } from '../../languages'
import { offlineAudioService } from '../../platform'
import { usePreferences } from '../settings/PreferencesContext'
import { LearnerProvider } from './LearnerContext'

interface WorkspaceProviderProps {
  children: ReactNode
  loading: ReactNode
  failure: ReactNode
}

/**
 * The personal workspace of the active language pair. The key makes React discard everything
 * below on a switch, so no state of one language can reach another.
 */
export function WorkspaceProvider(props: WorkspaceProviderProps) {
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

  if (!isLoaded) return props.loading
  const pack = getLanguagePack(pairId)
  return (
    <ActivePackContext value={pack}>
      {pack.targetFontClass && (
        // Loads the bundled font at once, so that no word changes its face on first sight.
        <div aria-hidden="true" className="pointer-events-none fixed opacity-0">
          <TargetText>{pack.scriptSystem.symbols[0]?.glyph}</TargetText>
        </div>
      )}
      <LearnerProvider key={pairId} {...props} />
    </ActivePackContext>
  )
}
