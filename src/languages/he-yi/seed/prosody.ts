import { WORD, composeLetters } from '../letters'
import { phonesOf, stressedSpan } from '../sounds'
import { wordForm } from './wordForms'

/** Little words that a sentence passes over. All others carry a beat. */
const WEAK_WORDS = new Set(
  (
    'דער די דאָס דעם דע אַ אַן און אין אינעם אויף אויפֿן פֿון פֿאַר פֿאַרן מיט מיטן צו צום בײַ בײַם נאָכן ' +
    'איך דו ער זי מיר איר זיי עס מע מען זיך מיך דיך אים איז בין ביסט זענען זענט האָב האָט האָסט האָבן ' +
    'אַז ווי ווײַל נאָר אָבער דורכן אונטערן'
  )
    .split(' ')
    .map(composeLetters),
)

/** The consonants that a letter of Hebrew spelling can stand for. */
const HEBREW_SPELLING: Readonly<Record<string, readonly string[]>> = Object.fromEntries(
  (
    [
      ['ב', 'b v'], ['בֿ', 'v'], ['ג', 'g'], ['ד', 'd'], ['ה', 'h'], ['ו', 'v'], ['ז', 'z'], ['ח', 'kh'],
      ['ט', 't'], ['י', 'y'], ['כ', 'kh'], ['ך', 'kh'], ['כּ', 'k'], ['ל', 'l'], ['מ', 'm'], ['ם', 'm'],
      ['נ', 'n'], ['ן', 'n'], ['ס', 's'], ['פּ', 'p'], ['פֿ', 'f'], ['פ', 'p f'], ['ף', 'f'], ['צ', 'ts'],
      ['ץ', 'ts'], ['ק', 'k'], ['ר', 'r'], ['ש', 'sh'], ['שׂ', 's'], ['תּ', 't'], ['ת', 's'],
    ] as const
  ).map(([letter, sounds]) => [composeLetters(letter), sounds.split(' ')]),
)

/**
 * The stressed syllable of a word from Hebrew among the letters that are printed: from the
 * consonant that opens it to the one that opens the next.
 */
function spanInHebrewSpelling(print: string, marked: string): readonly [number, number] | null {
  const letters = [...print]
  const phones = phonesOf(marked)
  const vowels = phones.flatMap(({ isVowel }, i) => (isVowel ? [i] : []))
  const stressed = phones.findIndex(({ isStressed }) => isStressed)
  if (vowels.length < 2) return null
  const places = new Map<number, number>()
  let at = 0
  phones.forEach(({ sound, isVowel }, i) => {
    if (isVowel) return
    const found = letters.findIndex((letter, j) => j >= at && HEBREW_SPELLING[letter]?.includes(sound))
    if (found < 0) return
    places.set(i, found)
    at = found + 1
  })
  const place = vowels.indexOf(stressed)
  const from = place === 0 ? 0 : places.get(stressed - 1)
  const next = vowels[place + 1]
  const to = next === undefined ? letters.length : places.get(next - 1)
  return from === undefined || to === undefined || from >= to ? null : [from, to]
}

/** A line with asterisks around the syllable that each full word leans on. */
export const markBeats = (text: string): string =>
  composeLetters(text).replace(WORD, (word) => {
    if (WEAK_WORDS.has(word)) return word
    const { marked, isLoshnKoydesh } = wordForm(word)!
    const span = isLoshnKoydesh ? spanInHebrewSpelling(word, marked) : stressedSpan(marked)
    if (!span) return `*${word}*`
    const letters = [...word]
    const part = (from: number, to?: number) => letters.slice(from, to).join('')
    return `${part(0, span[0])}*${part(...span)}*${part(span[1])}`
  })
