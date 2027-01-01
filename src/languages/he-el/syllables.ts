/**
 * Syllables of Greek as it is printed. The accent is always written on words of two syllables and
 * more, so nothing about stress has to be listed or guessed.
 */

const PLAIN_VOWEL: Readonly<Record<string, string>> = {
  ά: 'α', έ: 'ε', ή: 'η', ί: 'ι', ό: 'ο', ύ: 'υ', ώ: 'ω', ΐ: 'ι', ΰ: 'υ', ϊ: 'ι', ϋ: 'υ',
}

/** Accents and dots off. Final `ς` stays. */
export const withoutMarks = (text: string) =>
  [...text].map((letter) => {
    const plain = PLAIN_VOWEL[letter.toLowerCase()]
    return plain === undefined ? letter : letter === letter.toLowerCase() ? plain : plain.toUpperCase()
  }).join('')

export const hasAccent = (text: string) => /[άέήίόύώΐΰ]/iu.test(text)

/** Two letters with one sound. An accent on the first, or dots on the second, keeps them apart. */
const VOWEL = /ο[υύ]|α[ιί]|[εο][ιί]|υ[ιί]|[αεη][υύ]|[αεηιουωάέήίόύώϊϋΐΰ]/giu

/** Words that keep an unstressed `ι` before a vowel as a syllable of its own. In others it is a y. */
export const SPLIT_I =
  /^(?:αύριο|βιβλιοθήκη|ραδιόφωνο|εισιτήρι[οα]|εστιατόρι[οα]|κτίρι[οα]|συνέδρι[οα]|πλοί[οα]|βοήθεια|οικογένει[αες]+|κυρί[αες]+|κύρι[οεςαου]+|αλήθεια|πανεπιστήμιο|τελείως|αστεί.*|ωραί.*|νοσοκομεί.*|γραφεί.*|μουσεί.*|σχολεί.*|θαλάσσι.*|διεύθυνση|αεροδρόμιο|διάλειμμα|γενέθλια|συγχαρητήρια|επίσημ.*|δημόσι.*|σπάνι.*|υπόγει.*|ιστορί.*|φιλοξενί.*|ηλικιωμέν.*|τελευταί.*|σημείωμα|υγεία)$/u

/** What a Greek word can begin with, so what stays together at the start of a syllable. */
const ONSET =
  /^(?:μπ[λρ]?|ντ[ρ]?|γκ[λρ]?|τσ|τζ|σ[βγκμπτφχθ][λρ]?|[πβφκγχθδτ][λρ]|[πκ]τ|[φχ]θ|μν|[πχγθκτ]ν|βγ|βδ|φτ|χτ|σλ|σν|.)$/iu

/** `άνθρωπος` → `άν-θρω-πος`, and `παιδιά` → `παι-διά`: an `ι` that is only a y opens no syllable. */
export function syllablesOf(word: string): string[] {
  const splitsI = SPLIT_I.test(word.toLowerCase())
  const vowels = [...word.matchAll(VOWEL)].filter(
    ({ 0: text, index }, i, all) =>
      splitsI || index === 0 || !/^(?:ι|υ|ει|οι)$/iu.test(text) || all[i + 1]?.index !== index + text.length,
  )
  if (vowels.length < 2) return [word]
  const cuts = vowels.slice(1).map((vowel, i) => {
    const from = vowels[i]!.index + vowels[i]![0].length
    const between = word.slice(from, vowel.index)
    const isOnset = (text: string) => ONSET.test(text) || ONSET.test(text.replace(/(?:ι|υ|ει|οι)$/iu, ''))
    let keep = 0
    while (keep < between.length - 1 && !isOnset(between.slice(keep))) keep++
    return from + keep
  })
  return [0, ...cuts].map((start, i) => word.slice(start, cuts[i] ?? word.length))
}

/** The first accent of a word; words of one syllable carry none. */
export const stressedSyllable = (word: string) => Math.max(0, syllablesOf(word).findIndex(hasAccent))
