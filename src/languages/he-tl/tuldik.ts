/**
 * The marks of Tagalog (`tuldík`). Sources and the word table have them, print does not.
 *
 * `bása` stress before the last syllable, `bukás` on the last, `batà` before the last and a stop at
 * the end, `basâ` on the last and a stop. So a grave accent is the one mark that does not stand
 * where the stress is.
 */

const MARKS = /[\u0300-\u0302]/g
const VOWEL = /[aeiou]/i

/** As it is printed: without marks. `ñ` is a letter and stays. */
export const plain = (text: string): string => text.normalize('NFD').replace(MARKS, '').normalize('NFC')

export const normalize = (word: string): string => plain(word).toLowerCase()

/** The stop at the end of a word, which print does not show either. */
export const endsInStop = (marked: string): boolean => /[\u0300\u0302]$/.test(marked.normalize('NFD'))

/** One sound per item: `ng` and `ts` stay whole. */
const lettersOf = (word: string) => word.match(/ng|ts|./giu) ?? []

/** Consonants of loan words that open a syllable together. */
const ONSET = /^(?:[pbtkdgf][rl]|[sdt]y)$/i

/** Syllables of a word with or without marks. Every vowel is one, as in `ba-ba-e`. */
export function syllablesOf(word: string): string[] {
  const letters = lettersOf(word.normalize('NFC'))
  const isNucleus = letters.map((letter) => VOWEL.test(plain(letter)[0]!))
  const nuclei = isNucleus.flatMap((is, i) => (is ? [i] : []))
  if (nuclei.length === 0) return [word]
  const starts = nuclei.map((at, n) => {
    if (n === 0) return 0
    const between = at - nuclei[n - 1]! - 1
    if (between < 2) return at - between
    return at - (ONSET.test(letters.slice(at - 2, at).join('')) ? 2 : 1)
  })
  return starts.map((start, n) => letters.slice(start, starts[n + 1]).join(''))
}

/** Which syllable is stressed; `null` for a word of one syllable or without a mark. */
export function stressedSyllable(marked: string): number | null {
  const syllables = syllablesOf(marked)
  if (syllables.length < 2) return null
  // A first syllable that is said twice is marked as well, as in `umíinóm`. The last mark is the main one.
  const acute = syllables.map((syllable) => /[\u0301\u0302]/.test(syllable.normalize('NFD'))).lastIndexOf(true)
  if (acute >= 0) return acute
  return endsInStop(marked) ? syllables.length - 2 : null
}

/** What a linker makes of a word: `batà` → `bátang`, `basâ` → `basáng`, `kaibígan` → `kaibígang`. */
export function linked(marked: string): string | null {
  const last = plain(marked).at(-1)!.toLowerCase()
  if (last === 'n') return `${marked}g`
  if (!VOWEL.test(last)) return null
  const isGrave = marked.normalize('NFD').endsWith('\u0300')
  if (!isGrave) return `${marked.normalize('NFD').replace(/\u0302$/, '\u0301')}ng`.normalize('NFC')
  const syllables = syllablesOf(plain(marked))
  if (syllables.length < 2) return `${plain(marked)}ng`
  const at = syllables.length - 2
  syllables[at] = syllables[at]!.replace(VOWEL, '$&\u0301')
  return `${syllables.join('')}ng`.normalize('NFC')
}
