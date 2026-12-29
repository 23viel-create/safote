import { STRESS_MARK, splitWords, stripStress } from '../../../engine/stress'

const VOWELS = 'аеёиоуыэюя'
const isVowel = (cluster: string) => VOWELS.includes(stripStress(cluster).toLowerCase())

/** Short words that lean on their neighbours and carry no stress of their own. */
const CLITICS = new Set(
  'а и но в во с со к ко у о об обо на не нет за из от до для без по я ты он мы вы то же что где ли там тут вот от мне мной нам нас ваш мой наш свой все всё под над при бы был моя'.split(' '),
)

/**
 * How many of the consonants between two vowels still belong to the first of them. Russian
 * syllables like to stay open: only `й`, or `рлмн` before another kind of consonant, closes one.
 */
function closing(consonants: readonly string[]): number {
  const [first, ...rest] = consonants.map((letter) => letter.toLowerCase())
  const sign = rest[0] === 'ь' || rest[0] === 'ъ' ? 1 : 0
  const next = rest[sign]
  if (!first || !next || !'йрлмн'.includes(first)) return 0
  return first === 'й' || !'рлмн'.includes(next) ? 1 + sign : 0
}

/** The stressed syllable of a word between asterisks, with the consonants that belong to it. */
function markWord(word: string): string {
  const clusters = word.match(/\P{M}\p{M}*/gu)!
  const vowels = clusters.flatMap((cluster, i) => (isVowel(cluster) ? [i] : []))
  const at = clusters.findIndex(
    (cluster) => cluster.includes(STRESS_MARK) || cluster.toLowerCase() === 'ё',
  )
  const stressed = at >= 0 ? at : vowels.length === 1 ? vowels[0]! : -1
  if (stressed < 0 || CLITICS.has(stripStress(word).toLowerCase())) return word
  const order = vowels.indexOf(stressed)
  // One consonant opens the syllable, or all of them at the start of the word.
  const start = order === 0 ? 0 : Math.max(vowels[order - 1]! + 1, stressed - 1)
  const next = vowels[order + 1]
  const stop =
    next === undefined
      ? clusters.length
      : stressed + 1 + closing(clusters.slice(stressed + 1, next))
  return [
    clusters.slice(0, start).join(''),
    '*',
    clusters.slice(start, stop).join(''),
    '*',
    clusters.slice(stop).join(''),
  ].join('')
}

/** Marks the beats of a phrase for imitation. Derived, because the stress is in the text itself. */
export const markBeats = (text: string): string =>
  splitWords(text)
    .map((part, i) => (i % 2 === 1 ? markWord(part) : part))
    .join('')
