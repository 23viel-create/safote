import { type ReactNode, useEffect } from 'react'
import { ActivePackContext } from '../../components/ActivePackContext'
import { DEFAULT_PAIR_ID, getLanguagePack, hasLanguagePack } from '../../languages'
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

  if (!isLoaded) return props.loading
  return (
    <ActivePackContext value={getLanguagePack(pairId)}>
      <LearnerProvider key={pairId} {...props} />
    </ActivePackContext>
  )
}
