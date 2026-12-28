import { createContext, useContext } from 'react'
import type { LanguagePack } from '../engine/types'
import { DEFAULT_PAIR_ID, getLanguagePack } from '../languages'

/** The language pack in use; falls back to the default pair without a provider. */
export const ActivePackContext = createContext<LanguagePack>(getLanguagePack(DEFAULT_PAIR_ID))

export const useActivePack = () => useContext(ActivePackContext)
