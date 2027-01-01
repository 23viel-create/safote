import { stressed } from './stress'

/** Splits an Italian word into syllables and finds its stress, which spelling seldom shows. */

const VOWEL = /[aeiouàèéìòóù]/i
const STRESS_MARK = /[àèéìòóù]/i
/** Consonants that open a syllable together. */
const ONSET = /^(?:[bcdfgptv]r|[bcfgp]l|ch|gh|gn|gl|sc|qu|s.+|(?:ch|gh)[rl])$/i

/** One sound per item. `i` only softens the letter before it in `ciao`, `già` and `figlio`. */
const lettersOf = (word: string) =>
  word.match(/(?:sc|gl|c|g)i(?=[aeouàèéòóù])|ch|gh|gn|gl(?=i)|sc(?=[eièéì])|qu|./giu) ?? []

const isVowel = (letter: string) => letter.length === 1 && VOWEL.test(letter)

/** Unmarked `i` and `u` lean on a neighbour: on the vowel after them, or else on the one before. */
const isNucleus = (letters: readonly string[], i: number): boolean => {
  const letter = letters[i]
  if (letter === undefined || !isVowel(letter)) return false
  if (!/[iu]/i.test(letter)) return true
  const [before, after] = [letters[i - 1], letters[i + 1]]
  if (after !== undefined && isVowel(after)) return false
  return !(before !== undefined && isVowel(before) && isNucleus(letters, i - 1))
}

/** @param word May carry a stress mark inside, as `telèfono`; a mark on `i` or `u` also parts two vowels. */
export function syllablesOf(word: string): string[] {
  const letters = lettersOf(word)
  const nuclei = letters.flatMap((_, i) => (isNucleus(letters, i) ? [i] : []))
  if (nuclei.length < 2) return [word]
  const starts = nuclei.slice(1).map((nucleus, n) => {
    let first = nuclei[n]! + 1
    // `mai`, `causa`: the weak vowel closes the syllable, unless it opens the next one (`aiuto`).
    if (first < nucleus && isVowel(letters[first]!) && first + 1 < nucleus + 1 && !isVowel(letters[first + 1]!)) first++
    const between = letters.slice(first, nucleus)
    const consonants = between.filter((letter) => !isVowel(letter))
    const glides = between.length - consonants.length
    if (consonants.length < 2) return first
    let opening = 1
    while (opening < consonants.length && ONSET.test(consonants.slice(-opening - 1).join('')) && consonants.at(-opening - 1) !== consonants.at(-opening)) opening++
    return nucleus - glides - opening
  })
  return [0, ...starts].map((start, i) => letters.slice(start, starts[i]).join(''))
}

/** Which syllable is stressed: the marked one, else the one before the last. */
export function stressedSyllable(word: string): number {
  const syllables = syllablesOf(stressed(word))
  const marked = syllables.findIndex((syllable) => STRESS_MARK.test(syllable))
  return marked >= 0 ? marked : Math.max(0, syllables.length - 2)
}

/** The syllables as they are printed, split where they are said. */
export function printedSyllables(word: string): string[] {
  let at = 0
  return syllablesOf(stressed(word)).map((syllable) => word.slice(at, (at += syllable.length)))
}
