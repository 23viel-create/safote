import { stressed } from './stress'
import { stressedSyllable, syllablesOf } from './syllables'

/** Two vowels of a short word, as in `mìo` or `dùe`: the mark is needed for the split, not by a reader. */
const isShort = (marked: string) => /^[^aeiou]*[ìù][aeiou]$/i.test(marked)

const LONG_WORD = 3
const GRAVE: Readonly<Record<string, string>> = { a: 'à', i: 'ì', u: 'ù', A: 'À', I: 'Ì', U: 'Ù' }

/** In long words the default place is marked too. `e` and `o` stay plain when nobody listed them. */
function markDefault(word: string): string {
  const syllables = syllablesOf(word)
  if (syllables.length < LONG_WORD) return word
  const at = stressedSyllable(word)
  return syllables
    .map((syllable, i) => (i === at && !/[eo]/i.test(syllable) ? syllable.replace(/[aiu](?![aiu])/i, (vowel) => GRAVE[vowel]!) : syllable))
    .join('')
}

/** A text for the listening layer, with every stress that a reader could miss. */
export const markStress = (text: string) =>
  text.replace(/\p{L}+/gu, (word) => {
    const marked = stressed(word)
    if (isShort(marked)) return word
    return marked === word && !/[àèéìòóù]/i.test(word) ? markDefault(word) : marked
  })
