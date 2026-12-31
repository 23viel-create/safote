import { normalize, plain, stressedSyllable, syllablesOf } from './tuldik'

/**
 * What the two Filipino voices are given to read. Never displayed.
 *
 * They drop a vowel that carries a mark, and they read each spelling in one way only. So they get
 * plain text, and words that differ only in their stress get a spelling that moves it: an `h` after
 * the first vowel makes it long (`pihto`), and a hyphen before the last syllable does the same for
 * the end (`pi-toh`). Both effects were measured in both voices (see NOTES.md).
 */

/** Read alone, these would come out with one and the same stress. */
const ALONE = new Set('basa bukas pito aso tubo kita gabi baba puno tulog'.split(' '))
/** In a sentence the voices already stress `bukas` and `basa` before the end, and `gabi` and `kita` at it. */
const AT_THE_END = new Set('basa bukas aso puno tulog'.split(' '))
const isMisread = (word: string, isAlone: boolean) => {
  const key = normalize(word)
  if (isAlone) return ALONE.has(key)
  return key === 'aso' || (AT_THE_END.has(key) && stressedSyllable(word) === 1)
}

const VOWEL_END = /[aeiou]$/i

/** Where `h` or a hyphen is too weak in the voice of a man, and a double vowel keeps its sound. */
const RESPELLED: Readonly<Record<string, string>> = { bása: 'baasa', búkas: 'buukas', bukás: 'bukaas' }

function respelled(word: string): string {
  const known = RESPELLED[word]
  if (known) return known
  const syllables = syllablesOf(plain(word))
  if (stressedSyllable(word) === syllables.length - 1) {
    const [last] = syllables.splice(-1)
    return `${syllables.join('')}-${last}${VOWEL_END.test(last!) ? 'h' : ''}`
  }
  const at = syllables.length - 2
  syllables[at] = `${syllables[at]}h`
  return syllables.join('')
}

/** @param marked A text with its marks. */
export function voiceText(marked: string): string {
  const words = marked.normalize('NFC').match(/\p{L}[\p{L}\p{M}]*/gu) ?? []
  // Two vowels, and the service reports no end of speech for `oo` alone.
  if (words.length === 1 && plain(marked) === 'oo') return 'o o'
  return marked
    .normalize('NFC')
    .replace(/\p{L}[\p{L}\p{M}]*/gu, (word) => (isMisread(word, words.length === 1) ? respelled(word) : plain(word)))
}
