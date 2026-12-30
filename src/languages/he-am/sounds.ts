/**
 * Works out how a word sounds, in Hebrew letters, from its Fidel. Two things that Fidel does not
 * show are marked in the sources, and only there:
 *
 * - `+` after a letter that is said long: `ትል+ቅ`.
 * - `~` after a letter of the sixth order that has a vowel, and `_` after one that has none,
 *   where the rule for the short vowel would get it wrong.
 */

const FIRST = 0x1200
const LAST = 0x135a

/** The letters said with a burst of the throat. */
const EJECTIVE = '!'

/** Consonants by the row they have in Unicode, eight signs each. */
const CONSONANTS: Readonly<Record<string, string>> = {
  ሀ: 'ה', ለ: 'ל', ሐ: 'ה', መ: 'מ', ሠ: 'ס', ረ: 'ר', ሰ: 'ס', ሸ: 'שׁ', ቀ: 'ק!', በ: 'בּ', ቨ: 'ב',
  ተ: 'ת', ቸ: 'צ׳', ኀ: 'ה', ነ: 'נ', ኘ: 'ני', አ: 'א', ከ: 'כּ', ኸ: 'ה', ወ: 'ו', ዐ: 'א', ዘ: 'ז',
  ዠ: 'ז׳', የ: 'י', ደ: 'ד', ጀ: 'ג׳', ገ: 'ג', ጠ: 'ט!', ጨ: 'צ׳!', ጰ: 'פ!', ጸ: 'צ!', ፀ: 'צ!',
  ፈ: 'פ', ፐ: 'פּ',
  // Said with rounded lips, before `a` in nearly every word.
  ቈ: 'ק!ו', ኈ: 'הו', ኰ: 'כּו', ጐ: 'גו',
}

/** The five rows whose first form sounds like the fourth. */
const OPEN_FIRST_ORDER = 'ሀሐኀአዐ'

/** `1` to `7`, as the orders are counted, and `8` for a letter with `ʷa` such as `ሏ`. */
export type Order = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

export interface FidelLetter {
  char: string
  /** First form of its row. */
  row: string
  order: Order
}

export function fidelLetter(char: string): FidelLetter | null {
  const code = char.codePointAt(0) ?? 0
  if (code < FIRST || code > LAST) return null
  const order = ((code % 8) + 1) as Order
  return { char, row: String.fromCodePoint(code - (code % 8)), order }
}

/** The seven forms of a row. */
export const rowOf = (first: string): string[] =>
  Array.from({ length: 7 }, (_, i) => String.fromCodePoint(first.codePointAt(0)! + i))

/** The same vowel on another row. */
export const inRow = (char: string, row: string) =>
  String.fromCodePoint(row.codePointAt(0)! + (char.codePointAt(0)! % 8))

interface Segment extends FidelLetter {
  isLong: boolean
  /** Set by hand in the source. */
  hasVowel?: boolean
}

const MARKS = /[+~_]/g

export const withoutSoundMarks = (marked: string) => marked.replace(MARKS, '')

function segmentsOf(marked: string): Segment[] {
  const segments: Segment[] = []
  for (const char of marked) {
    const last = segments.at(-1)
    if (char === '+' && last) last.isLong = true
    else if (char === '~' && last) last.hasVowel = true
    else if (char === '_' && last) last.hasVowel = false
    else {
      const letter = fidelLetter(char)
      if (!letter) throw new Error(`"${marked}" has a sign that is not Fidel: "${char}"`)
      segments.push({ ...letter, isLong: false })
    }
  }
  return segments
}

/** Positions, in the text without marks, of the letters that are said long. */
export const geminatesOf = (marked: string): number[] =>
  segmentsOf(marked).flatMap(({ isLong }, i) => (isLong ? [i] : []))

/** How open a consonant is, for telling which two may close a word together. */
const openness = (row: string) =>
  'ወየ'.includes(row) ? 5 : row === 'ረ' ? 4 : row === 'ለ' ? 3.5 : 'መነኘ'.includes(row) ? 3 : 'ሀሐኀሠሰሸዘዠፈቨኸ'.includes(row) ? 2 : 1

/**
 * Which letters of the sixth order have the short vowel. A word never opens with two consonants,
 * never has three in a row, and closes with two only when the second is the more closed one.
 */
function vowelsOf(segments: readonly Segment[]): boolean[] {
  const has: boolean[] = []
  segments.forEach((segment, i) => {
    const { order, isLong, hasVowel, row } = segment
    if (order !== 6) return void has.push(true)
    if (hasVowel !== undefined) return void has.push(hasVowel)
    const isLast = i === segments.length - 1
    const isAfterVowel = i > 0 && has[i - 1]!
    if (isLast) {
      // A long letter closes a word by itself, and after another consonant the last one just follows.
      return void has.push(i === 0)
    }
    if (!isAfterVowel || isLong) return void has.push(true)
    const next = segments[i + 1]!
    const isBeforeLast = i === segments.length - 2 && next.order === 6 && next.hasVowel === undefined
    has.push(isBeforeLast && (next.isLong || openness(row) <= openness(next.row)))
  })
  return has
}

const VOWEL_SIGNS: Readonly<Record<Order, string>> = {
  1: 'ֶ', 2: 'וּ', 3: 'ִי', 4: 'ַ', 5: 'ֵ', 6: 'ִ', 7: 'וֹ', 8: 'ַ',
}
const FINAL_LETTERS: Readonly<Record<string, string>> = { מ: 'ם', נ: 'ן', פ: 'ף' }

/** Puts the vowel on the letter itself, before a sign that follows it such as `!` or `׳`. */
function spell(consonant: string, vowel: string) {
  const [, letter, dot, rest] = /^(.)([ּׁ]?)(.*)$/su.exec(consonant)!
  return vowel.startsWith('ו') ? consonant + vowel : `${letter}${dot}${vowel}${rest}`
}

function soundOfWord(marked: string): string {
  const segments = segmentsOf(marked)
  const has = vowelsOf(segments)
  let sound = ''
  segments.forEach(({ row, order, isLong }, i) => {
    const isLast = i === segments.length - 1
    const isOpen = OPEN_FIRST_ORDER.includes(row) && order === 1
    const vowelOrder: Order = isOpen ? 4 : order
    const consonant = CONSONANTS[row]!
    if (isLong && i > 0) {
      const coda = row === 'ኘ' ? 'נְ' : row === 'ወ' ? 'ו' : consonant
      // At the end of a word only the length is left: `לִבּ-בּ`.
      sound += `${coda}-`
    }
    if (!has[i]) {
      if (row === 'ወ') {
        const before = segments[i - 1]
        sound += before && [1, 4, 5].includes(before.order) ? 'אוּ' : 'וּ'
      } else if (row === 'ኘ') sound += 'נְי'
      else if (row === 'አ' || row === 'ዐ') sound += isLast ? '' : 'א'
      else if (isLast) sound += FINAL_LETTERS[consonant] ?? consonant
      else sound += row === 'የ' ? 'י' : spell(consonant, 'ְ')
      return
    }
    if (row === 'ኘ') {
      sound += order === 2 || order === 7 ? `נְי${VOWEL_SIGNS[order]}` : `נְי${VOWEL_SIGNS[vowelOrder]}`
    } else if (row === 'ወ' && order === 6) sound += 'ווּ'
    else if (order === 8 || 'ቈኈኰጐ'.includes(row)) {
      const base = consonant.replace(/ו$/u, '')
      sound += `${spell(base, 'ְ')}ו${VOWEL_SIGNS[order === 8 ? 8 : vowelOrder]}`
    } else sound += spell(consonant, VOWEL_SIGNS[vowelOrder])
    if (!isLast) return
    if (vowelOrder === 1) sound += 'ה'
    else if (vowelOrder === 4 || order === 8) sound += 'א'
    else if (vowelOrder === 5) sound += 'י'
  })
  return sound
}

/** Runs of Fidel letters with their marks. */
const WORD = /[\u1200-\u135a+~_]+/gu

/** How a marked text sounds. Signs between the words stay as they are in Hebrew. */
export const soundOf = (marked: string): string =>
  marked
    .replace(WORD, soundOfWord)
    .replaceAll('፣', ',')
    .replaceAll('።', '.')

export const hasEjective = (sound: string) => sound.includes(EJECTIVE)
