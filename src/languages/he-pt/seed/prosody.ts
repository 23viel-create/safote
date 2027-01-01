import { stressedSyllable, syllablesOf } from '../syllables'

/** Short words that lean on their neighbours and carry no beat of their own. */
const CLITICS = new Set(
  'a à ao aos as às com da das de do dos e em me meu na nas no nos num numa o os para pela pelo por pra pro que se sem seu te um uma'.split(' '),
)

/** Marks the stressed syllable of every word that carries a beat, for imitation. */
export const markBeats = (text: string): string =>
  text.replace(/\p{L}+/gu, (word) => {
    if (CLITICS.has(word.toLowerCase())) return word
    const at = stressedSyllable(word)
    return syllablesOf(word)
      .map((syllable, i) => (i === at ? `*${syllable}*` : syllable))
      .join('')
  })
