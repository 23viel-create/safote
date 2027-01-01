/** Splits a Portuguese word into syllables and finds its stress. Both follow from the spelling. */

const VOWEL = /^[aeiouáàâãéêíóôõú]$/i
/** Consonants that open a syllable together. */
const ONSET = /^(?:[bcdfgptv]r|[bcfgpt]l)$/i
/** After these letters a weak vowel stands alone: `rainha`, `sair`, `ainda`. */
const BREAKS_DIPHTHONG = /^(?:nh|[mnlrz](?![aeiouáàâãéêíóôõúh]))/i
const MARKED = /[áâéêíóôú]/i

/** One sound per item. The `u` of `qu` and `gu` belongs to the consonant. */
const lettersOf = (word: string) =>
  word.match(/ch|lh|nh|rr|ss|[qg]u(?=[aeiouáàâãéêíóôõú])|./giu) ?? []

const isVowel = (letter: string | undefined) => letter !== undefined && VOWEL.test(letter)

/** Whether two neighbouring vowels are one syllable. */
function isGlued(letters: readonly string[], at: number): boolean {
  const [first, second] = [letters[at - 1]!.toLowerCase(), letters[at]!.toLowerCase()]
  const rest = letters.slice(at + 1).join('')
  if (first + second === 'ão' || first + second === 'ãe' || first + second === 'õe') return true
  if (/^aos?$/i.test(letters.join(''))) return true
  if (second === 'i' || second === 'u') {
    if (first === second || BREAKS_DIPHTHONG.test(rest)) return false
    // `saiu` is `sa-iu`.
    return !(second === 'i' && /^u$/i.test(rest))
  }
  // `família`, `água`, `próprio`: at the end, after a marked syllable.
  return (
    'iu'.includes(first) && /^s?$/i.test(rest) && MARKED.test(letters.slice(0, at - 1).join(''))
  )
}

export function syllablesOf(word: string): string[] {
  const letters = lettersOf(word)
  const syllables: string[] = []
  let current = ''
  let hasNucleus = false
  for (let i = 0; i < letters.length; i++) {
    const letter = letters[i]!
    if (isVowel(letter)) {
      if (hasNucleus && !(isVowel(letters[i - 1]) && isGlued(letters, i))) {
        syllables.push(current)
        current = ''
      }
      current += letter
      hasNucleus = true
      continue
    }
    if (!hasNucleus) {
      current += letter
      continue
    }
    // How many consonants stand before the next vowel, and which of them open its syllable.
    let end = i
    while (end < letters.length && !isVowel(letters[end])) end++
    const cluster = letters.slice(i, end)
    i = end - 1
    if (end === letters.length) {
      current += cluster.join('')
      continue
    }
    const opening = cluster.length > 1 && ONSET.test(cluster.slice(-2).join('')) ? 2 : 1
    syllables.push(current + cluster.slice(0, -opening).join(''))
    current = cluster.slice(-opening).join('')
    hasNucleus = false
  }
  if (current) syllables.push(current)
  return syllables
}

/**
 * Which syllable is stressed: the one with a mark; otherwise the one before the last when the
 * word ends in `a`, `e`, `o`, `am` or `em`, and the last one in all other words.
 */
export function stressedSyllable(word: string): number {
  const syllables = syllablesOf(word)
  const marked = syllables.findIndex((syllable) => MARKED.test(syllable))
  if (marked >= 0) return marked
  const last = syllables.at(-1) ?? ''
  const isPlain = /(?:^|[^aeiouãõ])[aeo]s?$|(?:a|e)m$|ens$/i.test(last)
  return Math.max(0, syllables.length - (isPlain ? 2 : 1))
}
