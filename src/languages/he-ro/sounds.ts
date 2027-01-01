import { stressed, stressedSyllable } from './stress'
import { lettersOf, printed, rolesOf, syllableLengths } from './syllables'

/**
 * How Romanian sounds, in pointed Hebrew letters, one hyphen between syllables. Three signs stand
 * for what Hebrew does not have: `ְה` is `ă`, `ִי*` is `â` and `î`, and `'` is the whispered `i`.
 */

/** These begin with י that is never written. */
const GLIDED = /^(?:eu|el|ea|ei|ele|este|ești|e|eram|erai|era|erau)$/

const SIMPLE: Readonly<Record<string, string>> = {
  b: 'בּ', c: 'ק', d: 'ד', f: 'פ', g: 'ג', h: 'ה', j: 'ז׳', k: 'ק', l: 'ל', m: 'מ', n: 'נ', p: 'פּ', q: 'ק', r: 'ר', s: 'ס', ș: 'שׁ',
  t: 'ט', ț: 'צ', v: 'ב', w: 'וו', x: 'קס', z: 'ז',
}
const FINAL_FORMS: Readonly<Record<string, string>> = { מ: 'ם', נ: 'ן', פ: 'ף', צ: 'ץ' }
const SHVA = 'ְ'
const WHISPER = "'"

interface Syllable {
  before: string[]
  /** `oa` opens with a short `o`. */
  hasRounding: boolean
  vowel: string
  after: string[]
  isWhispered: boolean
}

function syllablesOf(word: string): Syllable[] {
  const letters = lettersOf(word).map(({ base }) => base)
  const roles = rolesOf(word)
  let at = 0
  return syllableLengths(word).map((length) => {
    const syllable: Syllable = { before: [], hasRounding: false, vowel: '', after: [], isWhispered: false }
    for (const end = at + length; at < end; at++) {
      const letter = letters[at]!
      const next = letters[at + 1]
      const side = syllable.vowel ? syllable.after : syllable.before
      switch (roles[at]) {
        case 'vowel':
          syllable.vowel = letter
          break
        case 'glide':
          if (letter === 'o') syllable.hasRounding = true
          else side.push(letter === 'u' ? 'וו' : 'י')
          break
        case 'closing':
          // `-ii` is one long vowel.
          if (!(letter === 'i' && syllable.vowel === 'i')) side.push(letter === 'i' ? 'י' : 'אוּ')
          break
        case 'whisper':
          // After צ׳ and ג׳ nothing is left of it.
          syllable.isWhispered = !/[cg]/.test(letters[at - 1]!)
          break
        case 'consonant': {
          const isSoft = /[cg]/.test(letter) && /[ei]/.test(next ?? '')
          if (letter === 'h' && /[cg]/.test(letters[at - 1] ?? '') && /[ei]/.test(next ?? '')) break
          side.push(isSoft ? (letter === 'c' ? 'צ׳' : 'ג׳') : (SIMPLE[letter] ?? ''))
          break
        }
        default:
      }
    }
    return syllable
  })
}

/** A vowel point goes on the letter itself, before the mark of צ׳, ג׳ and ז׳. */
const withPoint = (sign: string, point: string, mater: string) =>
  sign.endsWith('׳') ? `${sign.slice(0, -1)}${point}׳${mater}` : `${sign}${point}${mater}`

const POINTS: Readonly<Record<string, readonly [string, string]>> = {
  a: ['ַ', ''], ă: [SHVA, 'ה'], â: ['ִ', 'י*'], î: ['ִ', 'י*'], e: ['ֶ', ''], i: ['ִ', 'י'], o: ['', 'וֹ'], u: ['', 'וּ'],
}

function writeSyllable({ before, hasRounding, vowel, after, isWhispered }: Syllable, isStressed: boolean, isLast: boolean): string {
  const onset = [...before]
  const isOpen = after.length === 0 && !isWhispered
  let [point, mater] = POINTS[vowel] ?? ['', '']
  if (isOpen && vowel === 'a') [point, mater] = isLast ? ['ָ', 'ה'] : isStressed ? ['ָ', onset.length ? 'א' : ''] : ['ַ', onset.length ? 'א' : '']
  if (isOpen && vowel === 'e' && isLast) mater = 'ה'
  if (!isOpen && vowel === 'e' && after[0] === 'י') point = 'ֵ'
  const join = (signs: readonly string[]) => signs.map((sign) => withPoint(sign, SHVA, '')).join('')
  let opening: string
  if (hasRounding) opening = `${join(onset.slice(0, -1))}${onset.at(-1) ?? 'א'}וֹא${point}${mater.replace('א', '')}`
  else {
    const carrier = onset.pop() ?? 'א'
    opening = join(onset) + withPoint(carrier, point, mater)
  }
  const closing = after
    .map((sign, i) => (i < after.length - 1 && sign !== 'אוּ' && sign !== 'י' ? withPoint(sign, SHVA, '') : sign))
    .join('')
  const written = isLast && !isWhispered ? closing.replace(/[מנפצ]$/, (letter) => FINAL_FORMS[letter]!) : closing
  return opening + written + (isWhispered ? WHISPER : '')
}

function soundOfWord(word: string): string {
  const plain = printed(word)
  // The mark must not decide how `i` behaves in a word of one syllable.
  const marked = stressed(word)
  const syllables = syllablesOf(marked)
  if (GLIDED.test(plain) && syllables[0]!.before.length === 0) syllables[0]!.before.push('י')
  const at = stressedSyllable(word)
  return syllables.map((syllable, i) => writeSyllable(syllable, i === at, i === syllables.length - 1)).join('-')
}

const LEANING = 2

/** `n-am` and `văzut-o` are said as one word; in `bucătar-șef` both parts are words. */
function joinLeaning(text: string): { done: string[]; last: string } {
  const [first, ...rest] = text.split('-') as [string, ...string[]]
  return rest.reduce<{ done: string[]; last: string }>(
    ({ done, last }, part) => {
      // The whisper of `scuzați-mă` stays a whisper, and closes the word before the hyphen.
      const isClosed = last.length > LEANING && rolesOf(last).at(-1) === 'whisper' && !/^[aăâeiîou]/.test(part)
      const leans = (last.length <= LEANING || part.length <= LEANING) && !isClosed
      if (!leans) return { done: [...done, soundOfWord(last)], last: part }
      const head = last.length > LEANING ? stressed(last) : last
      const tail = last.length > LEANING ? part : stressed(part)
      const isGlided = last === 'mi' || last === 'ți' || last === 'i' || last === 'și'
      // The `י` of `e` and the `i` before it are one sound.
      return { done, last: isGlided && /^[aăeiou]/.test(part) ? `${head.slice(0, -1)}y${tail}` : head + tail }
    },
    { done: [], last: first },
  )
}

/** @param text As printed, possibly with stress marks. An apostrophe shows a dropped `l` (`omu'`). */
export const soundOf = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFC')
    .replace(/["'“”„«»()…]/g, '')
    .replace(/[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*/gu, (word) => soundOfPhraseWord(word))
    .replace(/[^\u0590-\u05ff ,.:!?*'-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

function soundOfPhraseWord(word: string): string {
  if (!word.includes('-')) return soundOfWord(word)
  const joined = joinLeaning(word)
  return [...joined.done, soundOfWord(joined.last)].join('-')
}
