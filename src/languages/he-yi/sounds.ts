import { composeLetters } from './letters'

/**
 * From a word in phonetic Yiddish spelling to how it sounds, in both varieties that are heard in
 * Israel. Words from Hebrew keep their old spelling in print, so the sources give them a phonetic
 * one as well (`wordForms.ts`), and everything else follows from that.
 *
 * Marks of the sources, never shown:
 * `~` after a vowel: Hasidic speech leaves it as it is
 * `^` after `וי`: the vowel of `הויז`, which Hasidic speech says as `ou` and not as `oy`
 * `'` before the stressed syllable, where that is not the first one
 */

export type Dialect = 'yivo' | 'hasidic'

const VOWELS = ['a', 'aa', 'e', 'i', 'o', 'u', 'ey', 'ay', 'oy', 'ou'] as const
type Vowel = (typeof VOWELS)[number]
type Consonant =
  | 'b' | 'v' | 'g' | 'd' | 'h' | 'z' | 'zh' | 'dzh' | 'kh' | 't' | 'tsh' | 'y' | 'k' | 'l' | 'm'
  | 'n' | 's' | 'p' | 'f' | 'ts' | 'r' | 'sh'

export interface Phone {
  sound: Vowel | Consonant
  isVowel: boolean
  isStressed: boolean
  /** Letters of the spelling that it stands for: from, to. */
  from: number
  to: number
}

/** Longest first. */
const SPELLINGS: readonly (readonly [string, Vowel | Consonant | ''])[] = (
  [
    ['דזש', 'dzh'], ['טש', 'tsh'], ['זש', 'zh'], ['וו', 'v'], ['וי', 'oy'], ['יי', 'ey'],
    ['ײַ', 'ay'], ['וּ', 'u'], ['יִ', 'i'], ['אַ', 'a'], ['אָ', 'o'], ['א', ''], ['ו', 'u'],
    ['ע', 'e'], ['י', 'i'], ['בֿ', 'v'], ['ב', 'b'], ['ג', 'g'], ['ד', 'd'], ['ה', 'h'], ['ז', 'z'],
    ['ח', 'kh'], ['ט', 't'], ['כּ', 'k'], ['כ', 'kh'], ['ך', 'kh'], ['ל', 'l'], ['מ', 'm'],
    ['ם', 'm'], ['נ', 'n'], ['ן', 'n'], ['ס', 's'], ['פּ', 'p'], ['פֿ', 'f'], ['ף', 'f'],
    ['צ', 'ts'], ['ץ', 'ts'], ['ק', 'k'], ['ר', 'r'], ['שׂ', 's'], ['ש', 'sh'], ['תּ', 't'],
    ['ת', 's'],
  ] as const
).map(([letters, sound]) => [composeLetters(letters), sound] as const)

const isVowelSound = (sound: string): sound is Vowel => (VOWELS as readonly string[]).includes(sound)
const VOWEL_LETTER = new RegExp(`^[${composeLetters('אַאָוּיִײַ')}עוא]`)
const MARKS = /[~^']/g

export const withoutSoundMarks = (marked: string) => marked.replace(MARKS, '')

/** The sounds of the standard, with what `marked` says about stress and Hasidic speech. */
export function phonesOf(marked: string, dialect: Dialect = 'yivo'): Phone[] {
  const text = composeLetters(marked)
  const phones: Phone[] = []
  const hasStressMark = text.includes("'")
  let isAfterMark = false
  let at = 0
  let letter = 0
  while (at < text.length) {
    const rest = text.slice(at)
    if (rest[0] === "'") {
      isAfterMark = true
      at++
      continue
    }
    const match = SPELLINGS.find(([letters]) => rest.startsWith(letters))
    if (!match) throw new Error(`No sound for "${rest[0]}" in "${marked}"`)
    let sound = match[1]
    const { length } = match[0]
    at += length
    const sign = text[at]
    if (sign === '~' || sign === '^') at++
    // `י` before a vowel is the consonant of `יאָר`.
    const after = text.slice(at)
    if (match[0] === 'י' && VOWEL_LETTER.test(after) && !after.startsWith('וו')) sound = 'y'
    if (sound !== '') {
      const isVowel = isVowelSound(sound)
      const isStressed =
        isVowel &&
        !phones.some((phone) => phone.isStressed) &&
        (hasStressMark ? isAfterMark : true)
      phones.push({
        sound: isVowel && dialect === 'hasidic' ? shifted(sound as Vowel, sign) : sound,
        isVowel,
        isStressed,
        from: letter,
        to: letter + length,
      })
    }
    letter += length
  }
  return phones
}

/** The five shifts from the standard to the Yiddish of Hasidic Israel. */
function shifted(vowel: Vowel, sign: string | undefined): Vowel {
  if (sign === '~') return vowel
  if (vowel === 'oy') return sign === '^' ? 'ou' : 'oy'
  return ({ o: 'u', u: 'i', ey: 'ay', ay: 'aa' } as Partial<Record<Vowel, Vowel>>)[vowel] ?? vowel
}

// In Hebrew letters

const LETTER: Readonly<Record<Consonant, string>> = {
  b: 'בּ', v: 'וו', g: 'ג', d: 'ד', h: 'ה', z: 'ז', zh: 'ז׳', dzh: 'ג׳', kh: 'כ', t: 'ט', tsh: 'צ׳',
  y: 'י', k: 'ק', l: 'ל', m: 'מ', n: 'נ', s: 'ס', p: 'פּ', f: 'פ', ts: 'צ', r: 'ר', sh: 'שׁ',
}
const FINAL: Readonly<Partial<Record<Consonant, string>>> = { kh: 'ך', m: 'ם', n: 'ן', f: 'ף', ts: 'ץ' }
/** The sign under the letter, and what is written after it. */
const POINT: Readonly<Record<Vowel, readonly [string, string]>> = {
  a: ['ַ', ''], aa: ['ַ', 'א'], e: ['ֶ', ''], i: ['ִ', 'י'], o: ['', 'וֹ'], u: ['', 'וּ'],
  ey: ['ֵ', 'יי'], ay: ['ַ', 'יי'], oy: ['', 'וֹי'], ou: ['ַ', 'אוּ'],
}

/** A sign belongs before the `׳` of `צ׳`. */
const pointed = (letter: string, sign: string) =>
  letter.endsWith('׳') ? `${letter.slice(0, -1)}${sign}׳` : letter + sign

/**
 * How a word sounds, as pointed Hebrew. `isFull` also writes the letters that a reader of Hebrew
 * leans on, `שַׁאבֶּעס`: for words whose print says nothing about their vowels.
 */
export function hebrewSound(marked: string, dialect: Dialect = 'yivo', isFull = false): string {
  const phones = phonesOf(marked, dialect)
  let result = ''
  phones.forEach(({ sound, isVowel }, i) => {
    const next = phones[i + 1]
    if (isVowel) {
      const [sign, after] = POINT[sound as Vowel]
      const isOpen = !next || next.isVowel || phones[i + 2]?.isVowel
      const isShort = sound === 'e' || sound === 'a'
      // Hebrew closes a word on an open `e` or `a` with a ה.
      const extra = !isFull ? (isShort && !next && i > 0 ? 'ה' : '') : sound === 'e' ? 'ע' : sound === 'a' && isOpen && next ? 'א' : ''
      const carrier = i === 0 || phones[i - 1]!.isVowel ? 'א' : ''
      result = pointed(result + carrier, sign) + after + extra
      // The `y` that is heard between `a:` and another vowel.
      if (sound === 'aa' && next?.isVowel) result += 'י'
      return
    }
    const consonant = sound as Consonant
    const isBeforeRound = next?.isVowel && ['o', 'u', 'oy'].includes(next.sound)
    const letter =
      i === 0 && consonant === 'kh'
        ? 'ח'
        : consonant === 'v' && isBeforeRound
          ? 'ו'
          : !next
            ? (FINAL[consonant] ?? LETTER[consonant])
            : LETTER[consonant]
    result += next && !next.isVowel ? pointed(letter, 'ְ') : letter
  })
  return result
}

/**
 * Where the stressed syllable begins and ends among the letters of the spelling: from the
 * consonants that open it to the ones that close it.
 */
export function stressedSpan(marked: string): readonly [number, number] | null {
  const phones = phonesOf(marked)
  const vowels = phones.flatMap(({ isVowel }, i) => (isVowel ? [i] : []))
  const at = phones.findIndex(({ isStressed }) => isStressed)
  if (at < 0 || vowels.length < 2) return null
  const place = vowels.indexOf(at)
  const previous = vowels[place - 1]
  const next = vowels[place + 1]
  // A single consonant between two vowels goes with the second, and of several all but the last.
  const onset = previous === undefined ? 0 : at - previous > 1 ? at - 1 : at
  const end = next === undefined ? phones.length - 1 : next - at > 1 ? next - 2 : at
  // The mark of the sources says where the syllable begins, also before several consonants.
  const mark = composeLetters(marked).indexOf("'")
  const from = mark >= 0 ? withoutSoundMarks(composeLetters(marked).slice(0, mark)).length : phones[onset]!.from
  return [place === 0 ? 0 : from, phones[end]!.to]
}
