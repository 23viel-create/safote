import { rowOf } from '../sounds'

/** The families whose letters sound alike, with the usual one first. */
const SAME_SOUND = [['ሀ', 'ሐ', 'ኀ'], ['አ', 'ዐ'], ['ሰ', 'ሠ'], ['ጸ', 'ፀ']] as const
const ORDERS = [0, 1, 2, 3, 4, 5, 6]

/** One string for each syllable. In `h` and `a`, the first and the fourth order are one sound. */
export const sameSoundLetters: readonly string[] = SAME_SOUND.flatMap((rows, i) => {
  const signs = ORDERS.map((order) => rows.map((row) => rowOf(row)[order]!).join(''))
  return i < 2
    ? [signs[0]! + signs[3]!, ...signs.filter((_, order) => order !== 0 && order !== 3)]
    : signs
})
