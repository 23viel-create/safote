import { stressed } from './stress'
import { stressedSyllable, syllablesOf } from './syllables'

/**
 * How Italian sounds, in pointed Hebrew letters, one hyphen between syllables. A double consonant
 * closes one syllable and opens the next (`פַּל-לָה`), and a stressed open syllable is long
 * (`פָּא-לָה`): together these are what the ear needs to tell `palla` from `pala`.
 */

/** In a source, joins two words where the first one doubles the consonant after it: `a+casa`. */
export const DOUBLING = '+'

/** `z` has two sounds and spelling does not tell which. These are the words with דז. */
const VOICED_Z = /^(?:zaino|zaini|zero|zona|zone|mezz.*|azzurr.*|pranz.*|zanzar.*|organizz.*|romanz.*)$/
/** A single `s` between vowels is ז, but not where a new part of the word begins. */
const PLAIN_S = /^(?:buonasera|buonaserata|stasera|risalire|cosiddett.*)$/

const PLAIN: Readonly<Record<string, string>> = { à: 'a', è: 'e', é: 'e', ì: 'i', ò: 'o', ó: 'o', ù: 'u' }
const SIMPLE: Readonly<Record<string, string>> = {
  b: 'בּ', d: 'ד', f: 'פ', j: 'י', k: 'ק', l: 'ל', m: 'מ', n: 'נ', p: 'פּ', q: 'ק', r: 'ר', t: 'ט', v: 'ב', w: 'וו', x: 'קס',
}
const FINAL_FORMS: Readonly<Record<string, string>> = { מ: 'ם', נ: 'ן', פ: 'ף' }
const SHVA = 'ְ'

type Sound =
  | { kind: 'consonant'; sign: string; isGlide?: boolean }
  | { kind: 'vowel'; vowel: string }
  | { kind: 'end' }

const isVowelLetter = (letter: string | undefined) => letter !== undefined && /[aeiouàèéìòóù]/.test(letter)

/** The sounds of a word, each syllable closed by an `end`. */
function soundsOf(word: string): Sound[] {
  const sounds: Sound[] = []
  const plainWord = [...word].map((letter) => PLAIN[letter] ?? letter).join('')
  const consonant = (sign: string) => sounds.push({ kind: 'consonant', sign })
  const voicedZ = VOICED_Z.test(plainWord)
  let position = 0
  for (const syllable of syllablesOf(word)) {
    for (let i = 0; i < syllable.length; i++) {
      const at = position + i
      const rest = word.slice(at)
      const letter = word[at]!
      const between = isVowelLetter(word[at - 1])
      const long = (sign: string) => {
        // Between vowels these are always said long, though they are written once.
        if (between) closeEarly(sounds, sign)
        consonant(sign)
      }
      const softens = (length: number) => /^i[aeouàèéòóù]/.test(rest.slice(length)) ? length + 1 : length
      const skip = (length: number) => (i += length - 1)
      if (/^sc[eièéì]/.test(rest)) long('שׁ'), skip(softens(2))
      else if (/^gn/.test(rest)) {
        if (between) closeEarly(sounds, 'נ')
        consonant('נ'), glide(sounds, 'י'), skip(2)
      } else if (/^gli/.test(rest)) {
        if (between) closeEarly(sounds, 'ל')
        consonant('ל')
        if (softens(2) === 3) glide(sounds, 'י'), skip(3)
        else glide(sounds, 'י'), skip(2)
      } else if (/^cc[eièéì]/.test(rest)) consonant('צ׳')
      else if (/^gg[eièéì]/.test(rest)) consonant('ג׳')
      else if (/^c[eièéì]/.test(rest)) consonant('צ׳'), skip(softens(1))
      else if (/^g[eièéì]/.test(rest)) consonant('ג׳'), skip(softens(1))
      else if (/^cq/.test(rest)) consonant('ק')
      else if (/^ch/.test(rest)) consonant('ק'), skip(2)
      else if (/^gh/.test(rest)) consonant('ג'), skip(2)
      else if (letter === 'c') consonant('ק')
      else if (letter === 'g') consonant('ג')
      else if (letter === 'z') {
        const sign = voicedZ ? 'דז' : 'צ'
        const isDouble = word[at + 1] === 'z' || word[at - 1] === 'z'
        if (between && !isDouble) closeEarly(sounds, sign[0]!)
        consonant(isDouble && word[at + 1] === 'z' ? sign[0]! : sign)
      } else if (letter === 's') {
        const next = word[at + 1]
        const isVoiced = (between && isVowelLetter(next) && !PLAIN_S.test(plainWord)) || /^s[bdglmnrv]/.test(rest)
        const sign = isVoiced ? 'ז' : 'ס'
        // `pasta` is printed `pa-sta`, and said with the `s` closing the first syllable.
        if (between && next !== 's' && next !== undefined && !isVowelLetter(next) && i === 0) {
          consonant(sign)
          moveEnd(sounds)
        } else consonant(sign)
      } else if (letter === 'h') continue
      else if (isVowelLetter(letter)) {
        const vowel = PLAIN[letter] ?? letter
        const next = word[at + 1]
        const isMarked = letter in PLAIN
        if ('iu'.includes(vowel) && !isMarked && isVowelLetter(next)) glide(sounds, vowel === 'i' ? 'י' : 'וו')
        else if ('iu'.includes(vowel) && !isMarked && between && !wasGlide(sounds)) sounds.push({ kind: 'consonant', sign: vowel === 'i' ? 'י' : 'אוּ', isGlide: true })
        else sounds.push({ kind: 'vowel', vowel })
      } else consonant(SIMPLE[letter] ?? '')
    }
    sounds.push({ kind: 'end' })
    position += syllable.length
  }
  return sounds
}

const glide = (sounds: Sound[], sign: string) => sounds.push({ kind: 'consonant', sign, isGlide: true })
const wasGlide = (sounds: readonly Sound[]) => {
  const last = sounds.at(-1)
  return last?.kind === 'consonant' && last.isGlide === true
}

/** Puts a consonant into the syllable that has just ended. */
function closeEarly(sounds: Sound[], sign: string) {
  if (sounds.at(-1)?.kind === 'end') sounds.splice(-1, 0, { kind: 'consonant', sign })
}

/** Moves the consonant just added into the syllable before it. */
function moveEnd(sounds: Sound[]) {
  const last = sounds.pop()!
  sounds.splice(-1, 0, last)
}

/** A vowel point goes on the letter itself, before the mark of צ׳ and ג׳ or the second sign of דז. */
const withPoint = (sign: string, point: string, mater: string) =>
  sign.endsWith('׳') ? `${sign.slice(0, -1)}${point}׳${mater}` : `${sign}${point}${mater}`

const POINTS: Readonly<Record<string, readonly [string, string]>> = {
  a: ['ַ', ''], e: ['ֶ', ''], i: ['ִ', 'י'], o: ['', 'וֹ'], u: ['', 'וּ'],
}

function writeSyllable(sounds: readonly Exclude<Sound, { kind: 'end' }>[], isStressed: boolean, isLast: boolean): string {
  const at = sounds.findIndex(({ kind }) => kind === 'vowel')
  const nucleus = sounds[at]
  const write = (items: typeof sounds) => items.map((sound) => (sound.kind === 'consonant' ? sound.sign : ''))
  if (nucleus?.kind !== 'vowel') return write(sounds).join('')
  const before = write(sounds.slice(0, at))
  const after = write(sounds.slice(at + 1))
  const { vowel } = nucleus
  const isOpen = after.length === 0
  let [point, mater] = POINTS[vowel]!
  if (isOpen && vowel === 'a') [point, mater] = isLast ? ['ָ', 'ה'] : isStressed ? ['ָ', before.length ? 'א' : ''] : ['ַ', before.length ? 'א' : '']
  if (isOpen && vowel === 'e' && isLast) mater = 'ה'
  if (!isOpen && vowel === 'e' && after[0] === 'י') point = 'ֵ'
  const carrier = before.pop() ?? 'א'
  const onset = before.map((sign) => (sign.endsWith('׳') ? `${sign.slice(0, -1)}${SHVA}׳` : sign + SHVA)).join('')
  // `buono`: two Vavs in a row would be unreadable, so the glide is written as a vowel.
  const opening = carrier === 'וו' && mater.startsWith('ו') ? `${onset.replace(/ְ$/, '') || 'א'}וּ${mater}` : onset + withPoint(carrier, point, mater)
  const closing = after
    .map((sign, i) => (i < after.length - 1 && sign !== 'אוּ' && sign !== 'י' ? sign + SHVA : sign))
    .join('')
  return opening + (isLast ? closing.replace(/[מנפ]$/, (letter) => FINAL_FORMS[letter]!) : closing)
}

function soundOfWord(word: string): string {
  const syllables: Exclude<Sound, { kind: 'end' }>[][] = [[]]
  for (const sound of soundsOf(stressed(word))) {
    if (sound.kind === 'end') syllables.push([])
    else syllables.at(-1)!.push(sound)
  }
  syllables.pop()
  const at = stressedSyllable(word)
  return syllables.map((sounds, i) => writeSyllable(sounds, i === at, i === syllables.length - 1)).join('-')
}

/** What a doubled consonant adds to the word before it: `a+casa` is `אַק-קָא-זָה`. */
function doubled(first: string, second: string): string {
  const [initial] = soundsOf(stressed(second.toLowerCase()))
  const sign = initial?.kind === 'consonant' ? initial.sign : ''
  const start = soundOfWord(first)
  const closed = start.replace(/ָה$/, 'ַ').replace(/ֶה$/, 'ֶ')
  return `${closed}${sign}-${soundOfWord(second)}`
}

/** @param text As printed, possibly with `+` and with stress marks inside words. */
export const soundOf = (text: string): string =>
  text
    .toLowerCase()
    .replace(/(\p{L})['’](?=\p{L})/gu, '$1ʼ')
    .replace(/(\p{L}+)\+(\p{L}+)/gu, (_, first: string, second: string) => doubled(first, second))
    .replace(/(?:[a-zà-ù]+ʼ)?[a-zà-ù]+/g, (word) => soundOfElided(word))
    .replace(/[«»"“”()'’]/g, '')
    .replace(/[^\u0590-\u05ff ,.:!?-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

/** `l'amico` is one word with the stress of its second part. */
function soundOfElided(text: string): string {
  const at = text.indexOf('ʼ')
  if (at < 0) return soundOfWord(text)
  const main = stressed(text.slice(at + 1))
  const hasMark = /[àèéìòóù]/.test(main)
  const syllables = syllablesOf(main)
  const index = hasMark ? -1 : Math.max(0, syllables.length - 2)
  const marked = syllables.map((syllable, i) => (i === index ? markVowel(syllable) : syllable)).join('')
  // No `h` of `ho` between them, or `l'ho` would be read as two sounds.
  return soundOfWord(text.slice(0, at) + marked.replace(/^h/, ''))
}

const MARKS: Readonly<Record<string, string>> = { a: 'à', e: 'è', i: 'ì', o: 'ò', u: 'ù' }
const markVowel = (syllable: string) =>
  syllable.replace(/(?:[aeo](?!.*[aeo])|[iu](?!.*[aeiou]))/, (vowel) => MARKS[vowel]!)
