/** How Spanish sounds, in pointed Hebrew letters. Spanish spelling is regular enough for rules. */

export type Dialect = 'neutral_latam' | 'rioplatense' | 'castilian'

/** Joins words that are said in one breath: `los‿amigos`. */
export const LINK = '‿'

/** Names whose spelling does not follow the rules, also inside a joined word. */
const IRREGULAR: readonly (readonly [string, string])[] = [
  ['méxic', 'méjic'], ['mexic', 'mejic'], ['oaxaca', 'oajaca'], ['whatsapp', 'uatsap'],
]

const PLAIN: Readonly<Record<string, string>> = { á: 'a', é: 'e', ó: 'o', í: 'i', ú: 'u' }

/** Vowel after a consonant, and with a carrier where there is none. */
const VOWEL_SIGNS: Readonly<Record<string, readonly [string, string]>> = {
  a: ['ַא', 'אַ'],
  e: ['ֶ', 'אֶ'],
  i: ['ִי', 'אִי'],
  o: ['וֹ', 'אוֹ'],
  u: ['וּ', 'אוּ'],
}
const FINAL_FORMS: Readonly<Record<string, string>> = { מ: 'ם', נ: 'ן', פ: 'ף' }
const SHVA = 'ְ'

interface Sound {
  /** Hebrew consonant, or `null` for a vowel. */
  consonant: string | null
  vowel?: string
  isGlide?: boolean
  /** A marked weak vowel is a syllable of its own even beside another vowel: `país`. */
  isAlone?: boolean
}

function soundsOf(letters: string, dialect: Dialect): Sound[] {
  const sounds: Sound[] = []
  const consonant = (letter: string) => sounds.push({ consonant: letter })
  const isAt = (i: number, pattern: RegExp) => pattern.test(letters.slice(i))
  for (let i = 0; i < letters.length; i++) {
    const letter = letters[i]!
    const isBeforeFront = isAt(i + 1, /^[eiéí]/)
    if (isAt(i, /^ch/)) consonant('צ׳'), i++
    else if (isAt(i, /^ll/) || isAt(i, /^y[aeiouáéíóú]/)) {
      consonant(dialect === 'rioplatense' ? 'שׁ' : 'י')
      if (letter === 'l') i++
    } else if (isAt(i, /^rr/)) consonant('ר'), consonant('ר'), i++
    else if (isAt(i, /^qu/)) consonant('ק'), i++
    else if (isAt(i, /^gu[eiéí]/)) consonant('ג'), i++
    else if (letter === 'c' || letter === 'z') {
      if (letter === 'z' || isBeforeFront) consonant(dialect === 'castilian' ? 'ת׳' : 'ס')
      else consonant('ק')
    } else if (letter === 's') {
      // Before a consonant the coast of Argentina only breathes it.
      const isBreathed = dialect === 'rioplatense' && isAt(i + 1, /^ ?[bcdfgjklmnpqrtvz]/)
      consonant(isBreathed ? 'ה' : 'ס')
    } else if (letter === 'g') consonant(isBeforeFront ? 'ח' : 'ג')
    else if (letter === 'j') consonant('ח')
    else if (letter === 'x') consonant('ק'), consonant('ס')
    else if (letter === 'ñ') consonant('נ'), consonant('י')
    else if (letter === 'h') continue
    else if ('bv'.includes(letter)) consonant('בּ')
    else if (letter === 'p') consonant('פּ')
    else if (letter === 'y') sounds.push({ consonant: null, vowel: 'i' })
    else if (letter === 'ü') sounds.push({ consonant: null, vowel: 'u' })
    else if (/[aeiouáéíóú]/.test(letter)) {
      sounds.push({
        consonant: null,
        vowel: PLAIN[letter] ?? letter,
        // A weak vowel without a mark leans on the vowel after it: `tiene`.
        isGlide: letter === 'i' && isAt(i + 1, /^[aeouáéóú]/),
        isAlone: letter === 'í',
      })
    } else {
      const same: Record<string, string> = {
        d: 'ד', f: 'פ', k: 'ק', l: 'ל', m: 'מ', n: 'נ', r: 'ר', t: 'ט', w: 'ו',
      }
      consonant(same[letter] ?? '')
    }
  }
  return sounds
}

function writeWord(sounds: readonly Sound[]): string {
  let text = ''
  for (const [i, { consonant, vowel, isGlide, isAlone }] of sounds.entries()) {
    const previous = sounds[i - 1]
    const next = sounds[i + 1]
    const isLast = next === undefined
    if (consonant !== null) {
      const isClosed = isLast || next.consonant !== null
      text += isLast ? (FINAL_FORMS[consonant] ?? consonant) : consonant
      if (isClosed && !isLast) text += SHVA
      continue
    }
    const opensOnConsonant = previous !== undefined && previous.consonant !== null
    if (isGlide) {
      text += opensOnConsonant ? `${SHVA}י` : 'י'
      continue
    }
    if (previous?.isGlide) {
      // `ie` before a consonant is written with a second yod, as Hebrew does: `סְיֶינְדוֹ`.
      text += vowel === 'e' && !isLast && i > 1 ? 'ֶי' : finish(VOWEL_SIGNS[vowel!]![0], vowel!, isLast)
      continue
    }
    if (opensOnConsonant) {
      text += finish(VOWEL_SIGNS[vowel!]![0], vowel!, isLast)
    } else if (vowel === 'i' && previous && !isAlone) {
      // The end of a diphthong: `hay`, `veinte`, `soy`.
      text += 'י'
    } else {
      text += VOWEL_SIGNS[vowel!]![1] + (isLast && 'ae'.includes(vowel!) ? 'ה' : '')
    }
  }
  // `la‿esquina`: the Alef that ends one vowel can carry the next.
  return text.replace(/ַאא/g, 'ַא')
}

const finish = (sign: string, vowel: string, isLast: boolean) =>
  !isLast ? sign : vowel === 'a' ? 'ָה' : vowel === 'e' ? 'ֶה' : sign

/** The same vowel twice across a word border is said once: `va‿a` is `va`. */
const fuse = (text: string) =>
  text
    .replace(/‿h/g, LINK)
    // At the end of a word `y` is a vowel, also when another word follows at once.
    .replace(/y‿/g, 'i‿')
    .replace(/([aeioáéíó])‿([aeioáéíó])/g, (all, a: string, b: string) =>
      (PLAIN[a] ?? a) === (PLAIN[b] ?? b) ? b : all,
    )
    // After an `a`, the `e` of `es-` is swallowed: `va‿a‿estar` ends up as `bastar`.
    .replace(/([aá])‿e(?=s[ptc])/g, '$1')
    .replaceAll(LINK, '')

/** @param text May join words with `‿`. */
export function soundOf(text: string, dialect: Dialect = 'neutral_latam'): string {
  const plain = fuse(
    IRREGULAR.reduce((result, [word, sound]) => result.replaceAll(word, sound), text.toLowerCase()),
  )
  return plain
    .replace(/[¿¡«»"“”()]/g, '')
    .replace(/\p{L}+/gu, (word, offset: number, whole: string) => {
      const after = whole.slice(offset + word.length).match(/^ ?\p{L}/u)?.[0] ?? ''
      // The next word decides whether a final `s` is breathed.
      const sounds = soundsOf(word + after, dialect)
      const own = soundsOf(word, dialect).length
      return writeWord(sounds.slice(0, own))
    })
    .replace(/[^\u0590-\u05ff ,.:!?-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
