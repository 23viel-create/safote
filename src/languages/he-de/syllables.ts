import { WEAK_PREFIX, spellingOf } from './spelling'

const UNIT = /io(?=n)|ie|ei|ai|au|eu|äu|aa|ee|oo|[aeiouyäöüé]|sch|ch|ck|ph|th|qu|[^aeiouyäöüé]/g
const isVowel = (unit: string) => /^[aeiouyäöüé]/.test(unit)
const ONSET = /^[bcdfgkpt][lr]$/

/** One part of a word, without borders inside. */
function splitPart(part: string): string[] {
  const units = part.match(UNIT) ?? []
  const starts = [0]
  let last = -1
  units.forEach((unit, i) => {
    if (!isVowel(unit)) return
    if (last >= 0) {
      const between = i - last - 1
      const taken = between === 0 ? 0 : between > 1 && ONSET.test(units[i - 2]! + units[i - 1]!) ? 2 : 1
      starts.push(i - taken)
    }
    last = i
  })
  return starts.map((start, i) => units.slice(start, starts[i + 1]).join(''))
}

/** The syllables of a word as they are written, and which of them is stressed. */
export function syllablesOf(word: string): { syllables: string[]; stressed: number } {
  const { marks } = spellingOf(word)
  const syllables: string[] = []
  let stressed = -1
  const parts = marks.split(/[|·]/)
  parts.forEach((part, i) => {
    part.split("'").forEach((piece, j) => {
      if (j > 0) stressed = syllables.length
      if (piece) syllables.push(...splitPart(piece))
    })
    if (i === 0 && stressed < 0 && parts.length > 1 && WEAK_PREFIX.test(part)) stressed = syllables.length
  })
  let at = 0
  // With the capital letters of the word.
  return { syllables: syllables.map((syllable) => word.slice(at, (at += syllable.length))), stressed: Math.max(stressed, 0) }
}
