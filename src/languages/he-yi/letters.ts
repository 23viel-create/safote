/**
 * Letters with a sign are kept as one character each (`אַ` is U+FB2E), so that a letter is one
 * step in a drill and one tile. Keyboards and other texts write letter and sign as two.
 */
const COMPOSED: readonly (readonly [string, string])[] = [
  ['\u05d9\u05d9\u05b7', '\ufb1f'],
  ['\u05f2\u05b7', '\ufb1f'],
  ['\u05d0\u05b7', '\ufb2e'],
  ['\u05d0\u05b8', '\ufb2f'],
  ['\u05d9\u05b4', '\ufb1d'],
  ['\u05d5\u05bc', '\ufb35'],
  ['\u05e4\u05bc', '\ufb44'],
  ['\u05e4\u05bf', '\ufb4e'],
  ['\u05d1\u05bf', '\ufb4c'],
  ['\u05db\u05bc', '\ufb3b'],
  ['\u05ea\u05bc', '\ufb4a'],
  ['\u05e9\u05c2', '\ufb2b'],
  // The joined pairs of old print.
  ['\u05f0', '\u05d5\u05d5'],
  ['\u05f1', '\u05d5\u05d9'],
  ['\u05f2', '\u05d9\u05d9'],
]

/** One spelling for every way to type a Yiddish letter. */
export const composeLetters = (text: string): string =>
  COMPOSED.reduce((result, [from, to]) => result.replaceAll(from, to), text)

/** A word: letters, also across the high hyphen of `עין־הרע`, a hyphen or an apostrophe. */
export const WORD = /[\p{L}\p{M}]+(?:[־'’-][\p{L}\p{M}]+)*/gu
