import { stressedSyllable, syllablesOf } from '../syllables'

/** Short words that lean on their neighbours and carry no beat of their own. */
const CLITICS = new Set(
  'ο η το οι τα του της των τον την τη τους τις μου σου μας σας με σε στο στη στην στον στα στους στις και κι να θα για από ως αν που ότι αλλά ένα έναν μια μία δεν δε μη μην ρε γιατί είναι όταν'.split(' '),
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
