/**
 * How German sounds, in pointed Hebrew letters. The spelling gives nearly everything away once the
 * borders inside a word are known (`spelling.ts`): voiced consonants turn voiceless at the end of a
 * part, `r` after a vowel melts into `a`, and `ch` follows the vowel before it.
 *
 * `ח׳` is the `ch` of `ich`, `ח` that of `Bach`. `אוּ׳` and `אוֹ׳` are `ü` and `ö`.
 */
import { WEAK_PREFIX, spellingOf } from './spelling'

export type Dialect = 'de_de' | 'de_at' | 'de_ch'

type Phone =
  /** A Hebrew letter or two; `׳` is added after its vowel sign. */
  | { kind: 'consonant'; letter: string; hasGeresh?: boolean }
  | { kind: 'vowel'; vowel: keyof typeof SIGNS }

const consonant = (letter: string, hasGeresh = false): Phone => ({ kind: 'consonant', letter, hasGeresh })
const vowel = (name: keyof typeof SIGNS): Phone => ({ kind: 'vowel', vowel: name })

const SIMPLE: Readonly<Record<string, string>> = {
  b: 'בּ', c: 'ק', d: 'ד', f: 'פ', g: 'ג', h: 'ה', j: 'י', k: 'ק', l: 'ל', m: 'מ', n: 'נ', p: 'פּ', r: 'ר', t: 'ט', v: 'פ', w: 'ב', z: 'צ', X: 'ח',
}
const DEVOICED: Readonly<Record<string, string>> = { b: 'פּ', d: 'ט', g: 'ק' }
const VOWEL_START = /^[aeiouyäöüé]/
const PLAIN_VOWELS: Readonly<Record<string, keyof typeof SIGNS>> = {
  a: 'a', e: 'e', é: 'e', ä: 'e', i: 'i', o: 'o', u: 'u', ö: 'ö', ü: 'ü', y: 'ü',
}

/** Consonants of more than one letter, the longest first. */
const CLUSTERS: readonly (readonly [RegExp, (before: string, rest: string) => Phone[]])[] = [
  [/^dsch/, () => [consonant('ג', true)]],
  [/^tsch/, () => [consonant('צ', true)]],
  [/^sch/, () => [consonant('שׁ')]],
  [/^chs/, () => [consonant('ק'), consonant('ס')]],
  [/^ch/, (before) => [/[aou]$/.test(before) && !/[äe]u$/.test(before) ? consonant('ח') : consonant('ח', true)]],
  [/^ck/, () => [consonant('ק')]],
  [/^ng/, () => [consonant('נג')]],
  [/^tz/, () => [consonant('צ')]],
  [/^ti(?=on)/, () => [consonant('צ'), consonant('י')]],
  [/^dt|^th|^tt/, () => [consonant('ט')]],
  [/^ph|^ff/, () => [consonant('פ')]],
  [/^pf/, () => [consonant('פּ'), consonant('פ')]],
  [/^qu/, () => [consonant('ק'), consonant('ב')]],
  [/^x/, () => [consonant('ק'), consonant('ס')]],
  [/^ß|^ss/, () => [consonant('ס')]],
  [/^G/, () => [consonant('ז', true)]],
]

/** One part of a word. Everything that depends on borders happens here. */
function phonesOfPart(part: string, dialect: Dialect): Phone[] {
  const phones: Phone[] = []
  let vowels = 0
  let i = 0
  while (i < part.length) {
    const rest = part.slice(i)
    const before = part.slice(0, i)
    const letter = part[i]!

    if (VOWEL_START.test(rest)) {
      vowels++
      const twice = rest.match(/^(?:ie|ei|ai|au|eu|äu|aa|ee|oo)/)?.[0]
      const after = rest.slice(twice ? 2 : 1)
      i += twice ? 2 : 1
      const isBeforeR = /^h?r(?![aeiouyäöü])/.test(after) && !/^rr/.test(after)
      // `-er`, `-ern`: a short `a`.
      if (letter === 'e' && !twice && isBeforeR && vowels > 1) {
        phones.push(vowel('a'))
        i++
        continue
      }
      // `-ig` at the end: as in `ich` in Germany, a plain `k` in Austria and Switzerland.
      if (letter === 'i' && !twice && vowels > 1 && /^g(?:$|[st])/.test(after)) {
        phones.push(vowel('i'), dialect === 'de_de' ? consonant('ח', true) : consonant('ק'))
        i++
        continue
      }
      if (twice === 'ei' || twice === 'ai') phones.push(vowel('ai'))
      else if (twice === 'au') phones.push(vowel('au'))
      else if (twice === 'eu' || twice === 'äu') phones.push(vowel('oi'))
      else phones.push(vowel(twice === 'ie' ? 'i' : PLAIN_VOWELS[letter]!))
      // `wir`, `Uhr`, `Tür`: after a long vowel `r` melts. After `a` and after a short one it stays.
      const isMelted = isBeforeR && letter !== 'a' && (!!twice || after[0] === 'h' || after.length === 1)
      if (isMelted) {
        phones.push(vowel('glide'))
        i += after[0] === 'h' ? 2 : 1
      } else if (after[0] === 'h' && !/^h[aouäöü]/.test(after)) i++ // An `h` after a vowel only makes it long.
      continue
    }

    const cluster = CLUSTERS.find(([pattern]) => pattern.test(rest))
    if (cluster) {
      phones.push(...cluster[1](before, rest))
      i += rest.match(cluster[0])![0].length
      continue
    }
    const next = part[i + 1] ?? ''
    if (letter === 's') {
      if (i === 0 && /^[pt]/.test(next)) phones.push(consonant('שׁ'))
      else phones.push(consonant(VOWEL_START.test(next) && (i === 0 || /[aeiouyäöülmnrh]$/.test(before)) ? 'ז' : 'ס'))
    } else {
      const isEnd = !/^[aeiouyäöülnrjw]/.test(next === letter ? (part[i + 2] ?? '') : next)
      phones.push(consonant((isEnd && DEVOICED[letter]) || SIMPLE[letter] || ''))
    }
    i += next === letter ? 2 : 1
  }
  return phones
}

/** Vowel after a consonant, and with a carrier where there is none. */
const SIGNS = {
  a: ['ַא', 'אַ'], e: ['ֶ', 'אֶ'], i: ['ִי', 'אִי'], o: ['וֹ', 'אוֹ'], u: ['וּ', 'אוּ'],
  ö: ['וֹ׳', 'אוֹ׳'], ü: ['וּ׳', 'אוּ׳'], ai: ['ַי', 'אַי'], au: ['ָאוּ', 'אָאוּ'], oi: ['וֹי', 'אוֹי'],
  /** What is left of an `r`. */
  glide: ['אַ', 'אַ'],
} as const
const FINAL_FORMS: Readonly<Record<string, string>> = { מ: 'ם', נ: 'ן', פ: 'ף', צ: 'ץ' }
const POINT = /^[\u05b0-\u05bb]/
const SHVA = 'ְ'

function writePhones(phones: readonly Phone[]): string {
  let text = ''
  for (const [i, phone] of phones.entries()) {
    const next = phones[i + 1]
    if (phone.kind === 'consonant') {
      const { letter, hasGeresh } = phone
      const sign =
        next?.kind === 'consonant' ? SHVA : next?.kind === 'vowel' ? (signOf(next, phones[i + 2])[0].match(POINT)?.[0] ?? '') : ''
      // The sign belongs under the letter, before its geresh.
      text += (next === undefined ? (FINAL_FORMS[letter] ?? letter) : letter) + sign + (hasGeresh ? '׳' : '')
      continue
    }
    const isJoined = phones[i - 1]?.kind === 'consonant'
    const [joined, alone] = signOf(phone, next)
    let sign = isJoined ? joined.replace(POINT, '') : alone
    if (next === undefined) {
      if (phone.vowel === 'e') sign += 'ה'
      if (phone.vowel === 'a' && isJoined) sign = 'א'
    }
    text += sign
  }
  // `Bürgeramt`: the Alef that ends one vowel can carry the next.
  return text.replace(/ַאא/g, 'ַא')
}

const signOf = (phone: Extract<Phone, { kind: 'vowel' }>, next?: Phone): readonly [string, string] =>
  // `mehr`: the vowel needs a letter to stand on before the `a`.
  phone.vowel === 'e' && next?.kind === 'vowel' && next.vowel !== 'glide' ? ['ֶה', 'אֶה'] : SIGNS[phone.vowel]

/** Joins the parts of a word; the same consonant twice at a border is said once. */
function phonesOf(word: string, dialect: Dialect): Phone[] {
  const { marks, said = marks } = spellingOf(word)
  return said
    .replace(/['’]/g, '')
    .split(/[|·]/)
    .flatMap((part, i, parts) => {
      const phones = phonesOfPart(part, dialect)
      const nextStart = parts[i + 1]?.[0]
      const last = phones.at(-1)
      return last?.kind === 'consonant' && nextStart && 'mnlfktr'.includes(nextStart) && part.endsWith(nextStart) ? phones.slice(0, -1) : phones
    })
}

const WORD = /’?\p{L}+(?:’\p{L}+)*/gu

/** The Hebrew sound of a text, word by word. */
export const soundOf = (text: string, dialect: Dialect = 'de_de'): string =>
  text
    .replace(/["[\]·]/g, '')
    .replace(/'/g, '’')
    .replace(WORD, (word) => writePhones(phonesOf(word, dialect)))
    .replace(/[^\u0590-\u05ff ,.:!?-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

/** Short though one consonant follows, or long though more do. */
const SHORT = new Set('ab am an bin bis das des es hab hat im in ins is man mit ob um und von vom was weg wes zum zur bus tram'.split(' '))
const LONG = new Set('buch kuchen besuch suchen tuch sprache hoch nach mond erst pferd obst arzt art bücher'.split(' '))

/** From the stressed syllable to the next border inside the word. */
function stressedPart(word: string): string {
  const { marks } = spellingOf(word)
  const parts = marks.split(/[|·]/)
  return marks.split("'")[1]?.split(/[|·]/)[0] ?? parts[parts.length > 1 && WEAK_PREFIX.test(parts[0]!) ? 1 : 0]!
}

/** Whether the stressed vowel is long or short, where the spelling or a list says so. */
export function vowelLength(word: string): 'long' | 'short' | null {
  const lower = word.toLowerCase()
  if (LONG.has(lower)) return 'long'
  if (SHORT.has(lower)) return 'short'
  if (/[^\p{L}]/u.test(lower) || spellingOf(word).said) return null
  const from = stressedPart(lower)
  if (SHORT.has(from)) return 'short'
  const [, nucleus = '', after = ''] = from.match(/^[^aeiouyäöü]*([aeiouyäöü]+)(.*)$/) ?? []
  if (/^(?:ei|ai|au|eu|äu)/.test(nucleus)) return null
  if (/^(?:ie|aa|ee|oo)/.test(nucleus) || /^(?:h|ß)/.test(after)) return 'long'
  if (/^(?:ck|tz|sch|x|([^aeiouyäöü])\1)/.test(after)) return 'short'
  // `ch` may follow either, and a `t` may be an ending: `sagt`.
  if (/^ch|^[^aeiouyäöü]s?t$/.test(after)) return null
  if (/^[^aeiouyäöü](?:$|[aeiouyäöü])/.test(after) && nucleus.length === 1) return 'long'
  return /^[^aeiouyäöü]{2}/.test(after) && !/^(?:[bdgkpt][lr]|st|r[dtslz])/.test(after) ? 'short' : null
}

/** A line for the listening layer, or nothing. */
export function lengthNote(word: string): string | undefined {
  const length = vowelLength(word)
  return length ? `התנועה המודגשת ${length === 'long' ? 'ארוכה' : 'קצרה'}` : undefined
}
