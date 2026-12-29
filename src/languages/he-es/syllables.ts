/** Splits a Spanish word into syllables and finds its stress. Both follow from the spelling alone. */

const STRONG = 'aeoáéó'
const VOWEL = /[aeiouáéíóúü]/i
/** Consonants that open a syllable together. */
const ONSET = /^(?:[bcfgpt]r|[bcfgp]l|dr|ch|ll|rr|qu|gu(?=[eiéí]))$/i

/** One sound per item: `ch`, `ll`, `rr`, `qu` and `gu` before `e` or `i` stay whole. */
const lettersOf = (word: string) => word.match(/ch|ll|rr|qu(?=[eiéí])|gu(?=[eiéí])|./giu) ?? []

const isVowel = (letter: string) => letter.length === 1 && VOWEL.test(letter)

/** Two vowels share a syllable unless both are strong, or the weak one carries the mark. */
const isGlued = (first: string, second: string) => {
  const [a, b] = [first.toLowerCase(), second.toLowerCase()]
  if ('íú'.includes(a) || 'íú'.includes(b)) return false
  return !(STRONG.includes(a) && STRONG.includes(b))
}

export function syllablesOf(word: string): string[] {
  const letters = lettersOf(word)
  // A final `y` closes a diphthong, as in `muy`.
  const vowelAt = letters.map(
    (letter, i) => isVowel(letter) || (/y/i.test(letter) && i === letters.length - 1),
  )
  const syllables: string[] = []
  let current = ''
  let hasNucleus = false
  for (let i = 0; i < letters.length; i++) {
    const letter = letters[i]!
    if (vowelAt[i]) {
      const previous = letters[i - 1]
      const isSame =
        hasNucleus && previous !== undefined && vowelAt[i - 1] && (/y/i.test(letter) || isGlued(previous, letter))
      if (hasNucleus && !isSame) {
        syllables.push(current)
        current = ''
      }
      current += letter
      hasNucleus = true
      continue
    }
    if (hasNucleus) {
      // How many consonants stand before the next vowel, and which of them open its syllable.
      let end = i
      while (end < letters.length && !vowelAt[end]) end++
      const cluster = letters.slice(i, end)
      if (end === letters.length) {
        current += cluster.join('')
        i = end - 1
        continue
      }
      const opening =
        cluster.length > 1 && ONSET.test(cluster.slice(-2).join('')) ? 2 : 1
      current += cluster.slice(0, -opening).join('')
      syllables.push(current)
      current = cluster.slice(-opening).join('')
      hasNucleus = false
      i = end - 1
      continue
    }
    current += letter
  }
  if (current) syllables.push(current)
  return syllables
}

/**
 * Which syllable is stressed: the one with a mark; otherwise the one before the last when the
 * word ends in a vowel, `n` or `s`, and the last one in all other words.
 */
export function stressedSyllable(word: string): number {
  const syllables = syllablesOf(word)
  const marked = syllables.findIndex((syllable) => /[áéíóú]/i.test(syllable))
  if (marked >= 0) return marked
  const isPlain = /[aeiouns]$/i.test(word)
  return Math.max(0, syllables.length - (isPlain ? 2 : 1))
}
