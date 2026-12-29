import { stressedSyllable, syllablesOf } from '../syllables'

/** Short words that lean on their neighbours and carry no beat of their own. */
const CLITICS = new Set(
  'a al ante con de del desde e el en la las le les lo los me mi mis ni nos o para pero por que se si sin su sus te tu tus u un una y'.split(' '),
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
