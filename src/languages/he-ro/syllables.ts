/**
 * Splits a Romanian word into syllables. A word may carry an acute on its stressed vowel, which
 * print never has; on `i` and `u` it also parts two vowels (`farmacíe`).
 */

export const ACUTE = '\u0301'

/** The word without its stress mark, as it is printed. */
export const printed = (text: string) => text.normalize('NFD').replaceAll(ACUTE, '').normalize('NFC')

interface Letter {
  /** As printed, small. */
  base: string
  isStressed: boolean
}

const VOWELS = 'aăâeiîou'
const isVowel = (base: string | undefined) => base !== undefined && VOWELS.includes(base)

/** Keeps `ă`, `â` and `î` whole and takes only the acute off. */
export const lettersOf = (word: string): Letter[] =>
  (word.toLowerCase().normalize('NFD').match(/\P{M}\p{M}*/gu) ?? []).map((cluster) => ({
    base: cluster.replaceAll(ACUTE, '').normalize('NFC'),
    isStressed: cluster.includes(ACUTE),
  }))

/** Two vowels that are two syllables although the same letters are usually one. */
const SPLIT =
  /^(?:re(?=al)|ide(?=al)|te(?=at)|andre(?=ea)|sca(?=un)|a(?=u[dz])|cre(?=a)|pri(?=et)|cli(?=en)|pi(?=an)|di(?=al|et)|vi(?=ol|it)|spani(?=ol)|muzici(?=an)|radi(?=o)|audi(?=o)|mili(?=o)|avi(?=o)|mai(?=a)|famili(?=a)|napoli(?=t))/
/** Two vowels at the end of a word that are one syllable although they are usually two. */
const JOINED_END = /^(?:prăj|înc|tă|ap(?=a))$/

export type Role = 'consonant' | 'mute' | 'glide' | 'vowel' | 'closing' | 'whisper'

/**
 * What each letter does. `mute` only softens the `c` or `g` before it, `whisper` is the last `i` of
 * `lupi`, `closing` the `i` or `u` at the end of `doi` and `nou`.
 */
export function rolesOf(word: string): Role[] {
  const letters = lettersOf(word)
  const at = (i: number) => letters[i]?.base
  const text = letters.map(({ base }) => base).join('')
  const split = SPLIT.exec(text)?.[0].length
  const last = letters.length - 1
  const roles: Role[] = []
  const isOnlyVowel = letters.filter(({ base }) => isVowel(base)).length === 1

  letters.forEach(({ base, isStressed }, i) => {
    const [before, next] = [at(i - 1), at(i + 1)]
    const afterNucleus = roles[i - 1] === 'vowel'
    const role = (): Role => {
      // `y` stands for an `i` that leans on the next word: `mi-e`.
      if (base === 'y') return 'glide'
      if (!isVowel(base)) return 'consonant'
      if (isStressed) return 'vowel'
      // The `i` of `-ii` is one long vowel, and so is the first of `copiii` with the rest after it.
      if (base === 'i' && i === last && !isVowel(before)) {
        const isFull = isOnlyVowel || /xi$/.test(text) || /[^aăâeiîou][lr]i$/.test(text) && !/(?:rl|lr|rr|ll)i$/.test(text)
        return isFull ? 'vowel' : 'whisper'
      }
      if (i + 1 === split) return 'vowel'
      if (split === i && afterNucleus && !isVowel(next)) return 'vowel'
      if (isVowel(next)) {
        if ('ei'.includes(base) && /[cg]/.test(before ?? '') && (base === 'i' ? /[aăou]/ : /[ao]/).test(next!)) return 'mute'
        if (base === 'e' && next === 'a') return 'glide'
        if (base === 'o' && next === 'a') return 'glide'
        if (base === 'i' && next !== 'i') {
          if (i === 0 || isVowel(before)) return 'glide'
          const endsThere = i + 1 === last
          return endsThere && !JOINED_END.test(text.slice(0, i)) ? 'vowel' : 'glide'
        }
        if (base === 'u' && isVowel(before) && next !== 'i') return 'glide'
      }
      if ('iu'.includes(base) && afterNucleus && !(base === 'i' && before === 'i' && next === 'n')) return 'closing'
      return 'vowel'
    }
    roles.push(role())
  })
  return roles
}

const LIQUID_CLUSTER = /^(?:[bcdfgptv]r|[bcfgpv]l|[cg]h[rl]?)$/

/** Where each syllable begins, in letters. */
function startsOf(word: string): number[] {
  const letters = lettersOf(word)
  const roles = rolesOf(word)
  const nuclei = roles.flatMap((role, i) => (role === 'vowel' ? [i] : []))
  return [
    0,
    ...nuclei.slice(1).map((nucleus, n) => {
      let first = nuclei[n]! + 1
      while (roles[first] === 'closing') first++
      // What stands right before the vowel belongs to it: glides, mute letters and one consonant.
      let start = nucleus
      while (start > first && (roles[start - 1] === 'glide' || roles[start - 1] === 'mute')) start--
      if (start > first) start--
      if (start > first && LIQUID_CLUSTER.test(letters.slice(start - 1, start + 1).map(({ base }) => base).join(''))) start--
      if (start > first && /^[cg]h/.test(letters.slice(start, start + 2).map(({ base }) => base).join(''))) return start
      return start
    }),
  ]
}

/** Lengths of the syllables in letters. */
export function syllableLengths(word: string): number[] {
  const starts = startsOf(word)
  const total = lettersOf(word).length
  return starts.map((start, i) => (starts[i + 1] ?? total) - start)
}
