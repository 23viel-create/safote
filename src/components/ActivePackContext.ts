import { createContext, useContext } from 'react'
import type { LanguagePack } from '../engine/types'

/** The language pack in use. It is loaded before anything that needs it is shown. */
export const ActivePackContext = createContext<LanguagePack | null>(null)

export function useActivePack(): LanguagePack {
  const pack = useContext(ActivePackContext)
  if (!pack) throw new Error('useActivePack needs a loaded language around it')
  return pack
}
