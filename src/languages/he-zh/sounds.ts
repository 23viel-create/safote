import type { SpokenForm } from '../../engine/types'

/**
 * Pinyin, what the four sandhi rules make of it, and how it sounds in Hebrew letters. Sources
 * write tones as digits: `dian4nao3`, with 5 for the neutral tone, `v` for `ü`, and `_` where
 * two words are usually written apart.
 */

export interface Syllable {
  letters: string
  tone: number
}

/** A word as it stands in a sentence. */
export interface SpokenWord {
  surface: string
  /** With tones as digits. */
  numbered: string
}

const TONE_MARKS: Readonly<Record<string, string>> = {
  a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ',
}

/** The mark stands on `a` or `e`, on the `o` of `ou`, and otherwise on the last vowel. */
function mark({ letters, tone }: Syllable): string {
  const plain = letters.replace('v', 'ü')
  const vowel = /[ae]/.exec(plain) ?? /o(?=u)/.exec(plain) ?? /[iouü](?=[^aeiouü]*$)/.exec(plain)
  if (tone === 5 || !vowel) return plain
  return plain.slice(0, vowel.index) + TONE_MARKS[vowel[0]]![tone - 1] + plain.slice(vowel.index + 1)
}

export const syllablesOf = (numbered: string): Syllable[] =>
  [...numbered.matchAll(/([a-zü]+)([1-5])/g)].map(([, letters, tone]) => ({
    letters: letters!,
    tone: Number(tone),
  }))

/** Puts syllables back together the way `numbered` groups them. */
function write(numbered: string, syllables: readonly Syllable[]): string {
  let index = 0
  return numbered
    .split('_')
    .map((part) =>
      syllablesOf(part)
        .map((_, i) => {
          const text = mark(syllables[index++]!)
          return i > 0 && /^[aeo]/.test(syllables[index - 1]!.letters) ? `'${text}` : text
        })
        .join(''),
    )
    .join(' ')
}

/** Pinyin as a dictionary prints it. */
export const pinyinOf = (numbered: string) => write(numbered, syllablesOf(numbered))

const DIGITS = '一二三四五六七八九十'

/** `一` keeps its own tone when it counts or orders, and changes when it means "a". */
function toneOfYi(before: string | undefined, after: string | undefined, next: Syllable | undefined) {
  const isNumber =
    !next ||
    (before !== undefined && `${DIGITS}第期零`.includes(before)) ||
    (after !== undefined && `${DIGITS}月号日`.includes(after))
  if (isNumber) return 1
  // The light `个` was once falling, and still counts as such.
  return next.tone === 4 || next.tone === 5 ? 2 : 4
}

/**
 * The tones as they are said in one breath: `不` and `一` by what follows, and then every low
 * tone before another low tone rises.
 *
 * @returns The syllables of each word.
 */
export function applySandhi(words: readonly SpokenWord[]): Syllable[][] {
  const flat = words.flatMap(({ surface, numbered }) =>
    // An `r` that joins the syllable before it has a character of its own, but no syllable.
    syllablesOf(numbered).map((syllable, i) => ({ syllable: { ...syllable }, char: surface[i] })),
  )
  flat.forEach(({ syllable, char }, i) => {
    const next = flat[i + 1]
    const before = flat[i - 1]?.char
    if (char === '不' && syllable.tone === 4) {
      if (before !== undefined && before === next?.char) syllable.tone = 5
      else if (next?.syllable.tone === 4) syllable.tone = 2
    }
    if (char === '一' && syllable.tone === 1) {
      syllable.tone = toneOfYi(before, next?.char, next?.syllable)
    }
  })
  let from = 0
  const result = words.map(({ numbered }) => {
    const count = syllablesOf(numbered).length
    const own = flat.slice(from, from + count).map(({ syllable }) => syllable)
    from += count
    return own
  })
  const raise = (first: Syllable | undefined, second: Syllable | undefined) => {
    if (first?.tone === 3 && second?.tone === 3) first.tone = 2
  }
  for (const word of result) word.forEach((syllable, i) => raise(syllable, word[i + 1]))
  result.forEach((word, i) => raise(word.at(-1), result[i + 1]?.[0]))
  return result
}

const INITIALS: Readonly<Record<string, string>> = {
  zh: 'ג׳', ch: 'צ׳', sh: 'ש', b: 'בּ', p: 'פּ', m: 'מ', f: 'פ', d: 'ד', t: 'ט', n: 'נ', l: 'ל',
  g: 'ג', k: 'ק', h: 'ח', j: 'ג׳', q: 'צ׳', x: 'ש', r: 'ז׳', z: 'דז', c: 'צ', s: 'ס',
}

/** After these, `i` is no vowel but a buzz that carries the consonant on. */
const BUZZ: Readonly<Record<string, string>> = {
  zh: 'ג׳ְר', ch: 'צ׳ְר', sh: 'שְׁר', r: 'ז׳ְר', z: 'דְזְ', c: 'צְסְ', s: 'סְזְ',
}

/** Rhymes, with the point or vowel that follows the consonant in front. */
const FINALS: Readonly<Record<string, string>> = {
  a: 'ַא', o: 'וּאוֹ', e: 'ֶה', ai: 'ַאי', ei: 'ֵיי', ao: 'ַאוֹ', ou: 'וֹאוּ', an: 'ַאן', en: 'ֶן',
  ang: 'ַאנְג', eng: 'ֶנְג', ong: 'וּנְג', i: 'ִי', ia: 'ְיַא', ie: 'ְיֶה', iao: 'ְיַאוֹ', iu: 'ְיוֹאוּ',
  ian: 'ְיֶן', in: 'ִין', iang: 'ְיַאנְג', ing: 'ִינְג', iong: 'ְיוּנְג', u: 'וּ', ua: 'וּאַא', uo: 'וּאוֹ',
  uai: 'וּאַי', ui: 'וּאֵיי', uan: 'וּאַן', un: 'וּאֶן', uang: 'וּאַנְג', v: 'ִיוּ', ve: 'ְיוּאֶה',
  van: 'ְיוּאֶן', vn: 'ִיוּן', ar: 'ַאר', er: 'ֶר', ianr: 'ְיַאר',
}

/** Syllables without a consonant in front. */
const ALONE: Readonly<Record<string, string>> = {
  a: 'אַה', e: 'אֶה', ai: 'אַי', ao: 'אַאוֹ', an: 'אַן', en: 'אֶן', er: 'אַר', ou: 'אוֹאוּ', yi: 'יִי', ya: 'יַא', ye: 'יֶה',
  yao: 'יַאוֹ', you: 'יוֹאוּ', yan: 'יֶן', yin: 'יִין', yang: 'יַאנְג', ying: 'יִינְג', yong: 'יוּנְג',
  yu: 'יוּ', yue: 'יוּאֶה', yuan: 'יוּאֶן', yun: 'יוּן', wu: 'ווּ', wa: 'ווַא', wo: 'ווֹ', wai: 'ווַאי',
  wei: 'ווֵיי', wan: 'ווַאן', wen: 'ווֶן', wang: 'ווַאנְג', wanr: 'ווַאר',
}

/** One syllable in Hebrew letters. Tones are not written: they are for the ear. */
export function hebrewSyllable(letters: string): string {
  const alone = ALONE[letters]
  if (alone !== undefined) return alone
  const [, initial = '', rest = ''] = /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])(.+)$/.exec(letters) ?? []
  if (rest === 'i' && BUZZ[initial]) return BUZZ[initial]
  const final = 'jqx'.includes(initial) ? rest.replace(/^u/, 'v') : rest
  // The dot of שׁ stands before the vowel.
  const consonant = INITIALS[initial] === 'ש' ? 'שׁ' : INITIALS[initial]
  const rhyme = FINALS[final]
  if (consonant === undefined || rhyme === undefined) throw new Error(`No sound for "${letters}"`)
  return consonant + rhyme
}

const hebrewWord = (numbered: string, syllables: readonly Syllable[]) => {
  let index = 0
  return numbered
    .split('_')
    .map((part) =>
      syllablesOf(part)
        .map(() => hebrewSyllable(syllables[index++]!.letters))
        .join('-'),
    )
    .join(' ')
}

/** The spoken pinyin of each word, for one breath. */
export const spokenWords = (words: readonly SpokenWord[]): string[] => {
  const syllables = applySandhi(words)
  return words.map(({ numbered }, i) => write(numbered, syllables[i]!))
}

/** The listening layer of words that are said in one breath. */
export function heardOf(breaths: readonly (readonly SpokenWord[])[]): SpokenForm {
  const words = breaths.flat()
  const spoken = breaths.flatMap(spokenWords).join(' ')
  const standard = words.map(({ numbered }) => pinyinOf(numbered)).join(' ')
  const soundL1 = words
    .map(({ numbered }) => hebrewWord(numbered, syllablesOf(numbered)))
    .join(' ')
  return { spoken, soundL1, ...(standard !== spoken && { standard }) }
}
