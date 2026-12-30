import { createContext, useContext } from 'react'
import type { ReadingPass } from '../engine/cjkReading'
import type { RubyPart, TextToken } from '../engine/types'

/**
 * How much help a word gets: that of a reading pass, or `always` where its sound is the point
 * or the answer was given.
 */
export type RubyMoment = ReadingPass | 'always'

/** A word of a text, with its pronunciation if it still needs one. */
export interface AnnotatedWord {
  surface: string
  ruby: string | null
  /** Which letters it belongs to, if not to the whole word. */
  parts?: readonly RubyPart[]
}

/** The support that accompanies target text until the learner reads the script. */
export interface Scaffold {
  /** Texts still come with a transliteration at this point of the way. */
  isOpen: boolean
  /** Reading the script is part of practice by now, also for words that are new. */
  expectsScript: boolean
  /** The learner is far enough to hear how another variety says the same. */
  showsVariants: boolean
  /** The learner has met every letter in the text. */
  canRead(text: string): boolean
  /** How a text sounds, in L1 letters; `null` when it should or can not be shown. */
  transliterate(text: string): string | null
  /** The pronunciation to show above a word, or `null`. */
  rubyOf(token: TextToken, moment: RubyMoment): string | null
  /** A text word by word; `null` in languages without pronunciation above their words. */
  annotate(text: string, moment: RubyMoment): AnnotatedWord[] | null
}

/** Languages without such support never have anything to show. */
export const ScaffoldContext = createContext<Scaffold>({
  isOpen: false,
  expectsScript: true,
  showsVariants: false,
  canRead: () => true,
  transliterate: () => null,
  rubyOf: () => null,
  annotate: () => null,
})

export const useScaffold = () => useContext(ScaffoldContext)
