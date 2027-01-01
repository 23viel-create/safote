import { printedSyllables, stressedSyllable } from '../syllables'

/** Short words that lean on their neighbours and carry no beat of their own. */
const CLITICS = new Set(
  'a ad al alla alle allo agli ai c ce che chi ci con d da dal dalla dalle dallo dagli dai del della delle dello degli dei di e ed gli glielo ho ha hai i il in l la le lo m ma me mi ne nel nella nelle nello negli nei o per se si su sul sulla sulle sullo sugli sui t te ti tra un una uno'.split(' '),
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
