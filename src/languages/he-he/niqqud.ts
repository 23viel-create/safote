/**
 * The sources of this pack are written once, in the full spelling of 2017 with vowel points
 * wherever a voice needs them: `תּוֹכְנִית`. The points say how a word sounds, the letters are what
 * the screen shows, and `plain` leads from the first to the second.
 */

/** Hebrew points and accents, without the maqaf (U+05BE), which is a sign of its own. */
const POINTS = /[\u0591-\u05bd\u05bf\u05c1-\u05c7]/g

/** Marks in the sources the letter that a spelling drill hides. */
export const SLOT_MARK = '°'

/** What a voice reads. */
export const pointed = (text: string): string => text.replaceAll(SLOT_MARK, '')

/** What the screen shows: ordinary print. */
export const plain = (text: string): string => pointed(text).replace(POINTS, '')

export const hasPoints = (text: string): boolean => text !== plain(text)
