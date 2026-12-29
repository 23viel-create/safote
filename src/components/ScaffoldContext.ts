import { createContext, useContext } from 'react'

/** The transliteration that accompanies target text until the learner reads the script. */
export interface Scaffold {
  /** Texts still come with a transliteration at this point of the way. */
  isOpen: boolean
  /** Reading the script is part of practice by now, also for words that are new. */
  expectsScript: boolean
  /** The learner has met every letter in the text. */
  canRead(text: string): boolean
  /** How a text sounds, in L1 letters; `null` when it should or can not be shown. */
  transliterate(text: string): string | null
}

/** Languages without a transliteration never have anything to show. */
export const ScaffoldContext = createContext<Scaffold>({
  isOpen: false,
  expectsScript: true,
  canRead: () => true,
  transliterate: () => null,
})

export const useScaffold = () => useContext(ScaffoldContext)
