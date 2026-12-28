import { useEffect, useState } from 'react'
import { storageService } from '../../platform'

export type StorageHealth = 'checking' | 'ready' | 'unavailable'

export function useStorageHealth(): StorageHealth {
  const [health, setHealth] = useState<StorageHealth>('checking')

  useEffect(() => {
    let active = true
    storageService.init().then(
      () => active && setHealth('ready'),
      (error: unknown) => {
        console.error('Local storage failed to initialize', error)
        if (active) setHealth('unavailable')
      },
    )
    return () => {
      active = false
    }
  }, [])

  return health
}
