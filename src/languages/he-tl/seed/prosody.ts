import { plain, stressedSyllable, syllablesOf } from '../tuldik'

/** Marks the stressed syllable of every word that has one, in the text as it is printed. */
export const markBeats = (marked: string): string =>
  marked.normalize('NFC').replace(/\p{L}[\p{L}\p{M}]*/gu, (word) => {
    const at = stressedSyllable(word)
    return syllablesOf(plain(word))
      .map((syllable, i) => (i === at ? `*${syllable}*` : syllable))
      .join('')
  })
