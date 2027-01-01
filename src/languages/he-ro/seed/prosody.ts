import { printedSyllables, stressedSyllable } from '../stress'

/** Short words that lean on their neighbours and carry no beat of their own. */
const CLITICS = new Set(
  'a ai al am ar au aș ca că ce cu cum da de din dar e el ea eu fi i iar îi îl îmi îți în într ji l la le lui m mă mi mai n ne ni nu o ori pe pentru prin s să se și sub spre sunt te ți un unde v vă'.split(' '),
)

/** Marks the stressed syllable of every word that carries a beat, for imitation. */
export const markBeats = (text: string): string =>
  text.replace(/\p{L}+/gu, (word) => {
    if (CLITICS.has(word.toLowerCase())) return word
    const at = stressedSyllable(word)
    return printedSyllables(word)
      .map((syllable, i) => (i === at ? `*${syllable}*` : syllable))
      .join('')
  })
