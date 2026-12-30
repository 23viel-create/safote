import { type LanguageInfo, languageInfo } from '../languages'
import { useActivePack } from './ActivePackContext'

/** Name, flag, letter and accent of the active language. */
export function useLanguageInfo(): LanguageInfo {
  const { pairId } = useActivePack()
  const info = languageInfo(pairId)
  if (!info) throw new Error(`"${pairId}" is missing from the manifest`)
  return info
}
