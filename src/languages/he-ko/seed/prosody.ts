import { blockOf, isSyllable, print } from '../sounds'

/** Consonants after which the voice is high from the first syllable on. */
const HIGH = new Set('ㄲㄸㅃㅆㅉㅋㅌㅍㅊㅅㅎ')

/**
 * Marks where the voice rises: in Seoul the first syllable of a phrase is high after an aspirated
 * or tense consonant, ㅅ or ㅎ, and otherwise the second. Words that are joined with `‿` share one
 * rise. It is higher, not louder and not longer.
 */
export const markBeats = (source: string): string =>
  source
    .split(' ')
    .map((run) => {
      const text = print(run)
      const places = [...text].flatMap((sign, i) => (isSyllable(sign) ? [i] : []))
      if (places.length < 2) return text
      const at = HIGH.has(blockOf(text[places[0]!]!).onset) ? places[0]! : places[1]!
      return `${text.slice(0, at)}*${text[at]}*${text.slice(at + 1)}`
    })
    .join(' ')

