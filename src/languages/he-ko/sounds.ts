import type { SpokenForm } from '../../engine/types'

/**
 * How Korean is said, worked out from the way it is written by the rules of standard Seoul
 * pronunciation. Sources mark only what the letters cannot tell, and `print` removes the marks:
 *
 * - `‿` joins two words that are said in one breath (`못‿가요`);
 * - `'` stands before a consonant that is tensed though no rule says so (`물'고기`);
 * - `+` stands before a syllable that gets an extra ㄴ (`깻+잎`);
 * - `|` divides a word whose parts are said as two words would be (`맛|없다`).
 */

export const LINK = '‿'

/** Words that always need such a mark, so that no source has to repeat it. */
const MARKED: readonly (readonly [RegExp, string])[] = [
  [/깻잎/g, '깻+잎'],
  [/(서울|지하철)역/g, '$1+역'],
  [/십육/g, '십+육'],
  [/열여(섯|덟)/g, '열+여$1'],
  [/맛없/g, '맛|없'],
  [/물고기/g, "물'고기"],
  [/비빔밥/g, "비빔'밥"],
  [/(술|빵)집/g, "$1'집"],
  [/(글|한)자(?=[는를가로]|\b|$| )/g, "$1'자"],
  // Of Chinese origin: ㄷ, ㅅ and ㅈ are tensed after ㄹ, but not in every word.
  [/솔직/g, "솔'직"],
  [/실수/g, "실'수"],
  [/일주/g, "일'주"],
  [/절대/g, "절'대"],
  [/결정/g, "결'정"],
  [/문법/g, "문'법"],
  [/인기/g, "인'기"],
  // `-(으)ㄹ` before a noun that depends on it, and before the ending `게`.
  [/(을|할|갈|볼|올|될|날|울|줄|쓸)[ ‿](수|것|거|데|때)/g, `$1${LINK}'$2`],
  [/(할|갈|볼|올|될|줄|을)게/g, "$1'게"],
]

const withMarks = (source: string) =>
  MARKED.reduce((text, [pattern, marked]) => text.replace(pattern, marked), source)

/** The text as it is printed. */
export const print = (source: string): string => source.replaceAll(LINK, ' ').replace(/['+|]/g, '')

const ONSETS = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ']
const VOWELS = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ']
const CODAS = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ']

/** The three parts of a syllable block, as separate letters. */
export interface Block {
  onset: string
  vowel: string
  coda: string
}

const FIRST = 0xac00
const LAST = 0xd7a3
export const isSyllable = (sign: string) => sign >= '가' && sign.charCodeAt(0) <= LAST

export function blockOf(sign: string): Block {
  const code = sign.charCodeAt(0) - FIRST
  return {
    onset: ONSETS[Math.floor(code / 588)]!,
    vowel: VOWELS[Math.floor((code % 588) / 28)]!,
    coda: CODAS[code % 28]!,
  }
}

export const joinBlock = ({ onset, vowel, coda }: Block): string =>
  String.fromCharCode(
    FIRST + ONSETS.indexOf(onset) * 588 + VOWELS.indexOf(vowel) * 28 + CODAS.indexOf(coda),
  )

/** Clusters: what stays below when the second letter moves on, and the letter that moves. */
const CLUSTERS: Readonly<Record<string, readonly [string, string]>> = {
  ㄳ: ['ㄱ', 'ㅅ'], ㄵ: ['ㄴ', 'ㅈ'], ㄶ: ['ㄴ', 'ㅎ'], ㄺ: ['ㄹ', 'ㄱ'], ㄻ: ['ㄹ', 'ㅁ'], ㄼ: ['ㄹ', 'ㅂ'],
  ㄽ: ['ㄹ', 'ㅅ'], ㄾ: ['ㄹ', 'ㅌ'], ㄿ: ['ㄹ', 'ㅍ'], ㅀ: ['ㄹ', 'ㅎ'], ㅄ: ['ㅂ', 'ㅅ'],
}
/** The seven sounds that can end a syllable. */
const NEUTRAL: Readonly<Record<string, string>> = {
  ㄲ: 'ㄱ', ㅋ: 'ㄱ', ㄳ: 'ㄱ', ㄺ: 'ㄱ', ㅅ: 'ㄷ', ㅆ: 'ㄷ', ㅈ: 'ㄷ', ㅊ: 'ㄷ', ㅌ: 'ㄷ', ㅎ: 'ㄷ', ㅍ: 'ㅂ',
  ㅄ: 'ㅂ', ㄿ: 'ㅂ', ㄼ: 'ㄹ', ㄽ: 'ㄹ', ㄾ: 'ㄹ', ㅀ: 'ㄹ', ㄵ: 'ㄴ', ㄶ: 'ㄴ', ㄻ: 'ㅁ',
}
const neutral = (coda: string) => NEUTRAL[coda] ?? coda
const TENSE: Readonly<Record<string, string>> = { ㄱ: 'ㄲ', ㄷ: 'ㄸ', ㅂ: 'ㅃ', ㅅ: 'ㅆ', ㅈ: 'ㅉ' }
const ASPIRATED: Readonly<Record<string, string>> = { ㄱ: 'ㅋ', ㄷ: 'ㅌ', ㅂ: 'ㅍ', ㅈ: 'ㅊ' }
const NASAL: Readonly<Record<string, string>> = { ㄱ: 'ㅇ', ㄷ: 'ㄴ', ㅂ: 'ㅁ' }

/** What happened on the way from the letters to the sound. */
export type SoundRule =
  | 'neutral' | 'linking' | 'tensing' | 'nasal' | 'aspiration' | 'h_drop' | 'palatal' | 'liquid' | 'cluster' | 'n_added'

const RULE_NAMES: Readonly<Record<SoundRule, string>> = {
  neutral: 'סיום סגור',
  linking: 'קישור',
  tensing: 'מתיחה',
  nasal: 'אפיון',
  aspiration: 'נשיפה',
  h_drop: 'ה׳ נופלת',
  palatal: 'חנכוך',
  liquid: 'נזילות',
  cluster: 'סיום כפול',
  n_added: 'נ׳ נוספת',
}

interface Spoken extends Block {
  /** Said as a word of its own: what comes before it is closed first. */
  isNewPart: boolean
  isTensed: boolean
  hasAddedN: boolean
}

/** Nouns whose last `의` belongs to the word; elsewhere it is the particle, said like ㅔ. */
const OWN_UI = /(회|주|강|거|동|정)의$/

/** A run that is said in one breath, syllable by syllable, as it sounds. */
function speak(run: string): { blocks: Block[]; rules: Set<SoundRule> } {
  const rules = new Set<SoundRule>()
  const said: Spoken[] = []
  let marks = ''
  for (const sign of run) {
    if (!isSyllable(sign)) {
      marks += sign
      continue
    }
    said.push({
      ...blockOf(sign),
      isNewPart: marks.includes(LINK) || marks.includes('|'),
      isTensed: marks.includes("'"),
      hasAddedN: marks.includes('+'),
    })
    marks = ''
  }

  // The vowel ㅢ is whole only at the head of a word.
  const words = run.split(LINK).map((word) => [...word].filter(isSyllable).join(''))
  let at = 0
  for (const word of words) {
    ;[...word].forEach((sign, i) => {
      const block = said[at + i]!
      if (block.vowel !== 'ㅢ' || (i === 0 && block.onset === 'ㅇ')) return
      const isParticle = sign === '의' && i === word.length - 1 && !OWN_UI.test(word)
      block.vowel = isParticle ? 'ㅔ' : 'ㅣ'
    })
    at += word.length
  }

  said.forEach((here, i) => {
    const next = said[i + 1]
    if (!next) {
      const closed = neutral(here.coda)
      if (closed !== here.coda) rules.add(CLUSTERS[here.coda] ? 'cluster' : 'neutral')
      here.coda = closed
      return
    }
    if (next.isTensed && TENSE[next.onset]) {
      next.onset = TENSE[next.onset]!
      rules.add('tensing')
    }
    if (here.coda === '') return
    if (next.hasAddedN && next.onset === 'ㅇ') {
      next.onset = 'ㄴ'
      rules.add('n_added')
    }
    if (next.isNewPart) {
      const closed = neutral(here.coda)
      // Before ㅎ the closed sound still melts into it: `못‿해요` is [모태요].
      if (closed !== here.coda && !'ㅎ'.includes(here.coda)) rules.add(CLUSTERS[here.coda] ? 'cluster' : 'neutral')
      here.coda = closed
    }

    const hasFinalH = here.coda === 'ㅎ' || here.coda === 'ㄶ' || here.coda === 'ㅀ'
    if (hasFinalH) {
      const rest = CLUSTERS[here.coda]?.[0] ?? ''
      if (ASPIRATED[next.onset]) {
        next.onset = ASPIRATED[next.onset]!
        here.coda = rest
        rules.add('aspiration')
        return
      }
      if (next.onset === 'ㅅ') {
        next.onset = 'ㅆ'
        here.coda = rest
        rules.add('tensing')
        return
      }
      rules.add('h_drop')
      here.coda = rest
      // `놓는` is [논는]; before a vowel the ㅎ leaves nothing behind.
      if (next.onset === 'ㄴ' && rest === '') {
        here.coda = 'ㄴ'
        return
      }
      if (rest === '') return
    }

    if (next.onset === 'ㅎ') {
      const [rest, last] = CLUSTERS[here.coda] ?? ['', here.coda]
      // ㅈ keeps its own sound here; the other letters that close as ㄷ give ㅌ.
      const base = last === 'ㅈ' ? 'ㅈ' : neutral(last)
      if (ASPIRATED[base]) {
        const isPalatal = base === 'ㄷ' && here.coda === 'ㄷ' && next.vowel === 'ㅣ'
        next.onset = isPalatal ? 'ㅊ' : ASPIRATED[base]!
        here.coda = rest
        rules.add(isPalatal ? 'palatal' : 'aspiration')
        return
      }
    }

    if (next.onset === 'ㅇ' && here.coda !== 'ㅇ') {
      const [rest, last] = CLUSTERS[here.coda] ?? ['', here.coda]
      here.coda = rest
      const isPalatal = (last === 'ㄷ' || last === 'ㅌ') && !next.isNewPart && (next.vowel === 'ㅣ' || next.vowel === 'ㅕ')
      next.onset = isPalatal ? (last === 'ㄷ' ? 'ㅈ' : 'ㅊ') : rest && last === 'ㅅ' ? 'ㅆ' : last
      rules.add(isPalatal ? 'palatal' : 'linking')
      return
    }

    const written = here.coda
    if (TENSE[next.onset] && (written === 'ㄺ' && next.onset === 'ㄱ')) {
      // A verb keeps the ㄹ before ㄱ: `읽고` is [일꼬].
      here.coda = 'ㄹ'
      next.onset = 'ㄲ'
      rules.add('cluster').add('tensing')
      return
    }
    here.coda = neutral(written)
    if (CLUSTERS[written] && !hasFinalH) rules.add('cluster')
    else if (here.coda !== written) rules.add('neutral')
    const tenses = 'ㄱㄷㅂ'.includes(here.coda) || ['ㄵ', 'ㄻ', 'ㄼ', 'ㄾ'].includes(written)
    if (tenses && TENSE[next.onset]) {
      next.onset = TENSE[next.onset]!
      rules.add('tensing')
    } else if (NASAL[here.coda] && 'ㄴㅁㄹ'.includes(next.onset)) {
      here.coda = NASAL[here.coda]!
      if (next.onset === 'ㄹ') next.onset = 'ㄴ'
      rules.add('nasal')
    } else if ((here.coda === 'ㅁ' || here.coda === 'ㅇ') && next.onset === 'ㄹ') {
      next.onset = 'ㄴ'
      rules.add('nasal')
    } else if ((here.coda === 'ㄴ' && next.onset === 'ㄹ') || (here.coda === 'ㄹ' && next.onset === 'ㄴ')) {
      here.coda = next.onset = 'ㄹ'
      rules.add('liquid')
    }
  })

  for (const block of said) {
    // No glide is heard after ㅈ, ㅉ and ㅊ, nor in ㅖ after a consonant.
    if ('ㅈㅉㅊ'.includes(block.onset)) {
      const plain: Record<string, string> = { ㅑ: 'ㅏ', ㅕ: 'ㅓ', ㅛ: 'ㅗ', ㅠ: 'ㅜ', ㅖ: 'ㅔ' }
      block.vowel = plain[block.vowel] ?? block.vowel
    }
    if (block.vowel === 'ㅖ' && !'ㅇㄹ'.includes(block.onset)) block.vowel = 'ㅔ'
  }
  return { blocks: said, rules }
}

const HEBREW_ONSETS: Readonly<Record<string, string>> = {
  ㄱ: 'ג', ㄲ: 'קּ', ㅋ: 'קְה', ㄷ: 'ד', ㄸ: 'טּ', ㅌ: 'טְה', ㅂ: 'בּ', ㅃ: 'פּ', ㅍ: 'פְּה', ㅈ: 'ג׳', ㅉ: 'צּ׳', ㅊ: 'צְ׳ה',
  ㅅ: 'ס', ㅆ: 'סּ', ㄴ: 'נ', ㅁ: 'מ', ㄹ: 'ר', ㅇ: 'א', ㅎ: 'ה',
}
const HEBREW_CODAS: Readonly<Record<string, string>> = {
  '': '', ㄱ: 'ק', ㄴ: 'ן', ㄷ: 'ט', ㄹ: 'ל', ㅁ: 'ם', ㅂ: 'פּ', ㅇ: 'נג',
}
/** `°` after a vowel: the lips stay loose. It is all that tells ㅓ from ㅗ, and ㅡ from ㅜ. */
const LOOSE = '°'
/** Glide, and the vowel itself. */
const HEBREW_VOWELS: Readonly<Record<string, readonly ['' | 'י' | 'ו', string]>> = {
  ㅏ: ['', 'a'], ㅐ: ['', 'e'], ㅔ: ['', 'e'], ㅣ: ['', 'ִי'], ㅗ: ['', 'וֹ'], ㅜ: ['', 'וּ'], ㅓ: ['', `וֹ${LOOSE}`], ㅡ: ['', `וּ${LOOSE}`],
  ㅑ: ['י', 'a'], ㅕ: ['י', `וֹ${LOOSE}`], ㅛ: ['י', 'וֹ'], ㅠ: ['י', 'וּ'], ㅒ: ['י', 'e'], ㅖ: ['י', 'e'],
  ㅘ: ['ו', 'a'], ㅝ: ['ו', `וֹ${LOOSE}`], ㅙ: ['ו', 'e'], ㅚ: ['ו', 'e'], ㅞ: ['ו', 'e'], ㅟ: ['ו', 'ִי'], ㅢ: ['', `וּ${LOOSE}י`],
}

function hebrewOf({ onset, vowel, coda }: Block, previousCoda: string): string {
  const [glide, core] = HEBREW_VOWELS[vowel]!
  const isHushed = (onset === 'ㅅ' || onset === 'ㅆ') && (glide === 'י' || 'ㅣㅟ'.includes(vowel))
  const base = isHushed ? (onset === 'ㅅ' ? 'שׁ' : 'שּׁ') : onset === 'ㄹ' && previousCoda === 'ㄹ' ? 'ל' : HEBREW_ONSETS[onset]!
  const sound = core === 'a' ? (coda ? 'ַא' : 'ַה') : core === 'e' ? (coda ? 'ֶ' : 'ֶה') : core
  if (!glide) return base + sound + HEBREW_CODAS[coda]!
  const head = onset === 'ㅇ' ? '' : `${base}ְ`
  return head + (glide === 'י' ? 'י' : sound.startsWith('ו') ? 'ו' : 'וו') + sound + HEBREW_CODAS[coda]!
}

const lettersOf = (text: string) => text.replace(/[^가-힣]/g, '')

/** How a source is said: in Hangul, in Hebrew letters, and by which rules it changed. */
export function heardOf(source: string): SpokenForm {
  const marked = withMarks(source)
  const rules = new Set<SoundRule>()
  const hangul: string[] = []
  const hebrew: string[] = []
  for (const run of marked.match(/[가-힣‿'+|]+/gu) ?? []) {
    const { blocks, rules: found } = speak(run)
    if (blocks.length === 0) continue
    found.forEach((rule) => rules.add(rule))
    hangul.push(blocks.map(joinBlock).join(''))
    hebrew.push(blocks.map((block, i) => hebrewOf(block, blocks[i - 1]?.coda ?? '')).join('-'))
  }
  const spoken = hangul.join(' ')
  const written = print(source)
  const isSame = lettersOf(written) === lettersOf(spoken)
  return {
    ...(!isSame && { standard: written }),
    spoken: `[${spoken}]`,
    soundL1: hebrew.join(' ').normalize(),
    noteL1: rules.size === 0 ? 'נשמע כמו שכתוב' : [...rules].map((rule) => RULE_NAMES[rule]).join(' · '),
  }
}

const FILE_LETTERS: Readonly<Record<string, string>> = {
  ㄱ: 'g', ㄲ: 'kk', ㅋ: 'k', ㄷ: 'd', ㄸ: 'tt', ㅌ: 't', ㅂ: 'b', ㅃ: 'pp', ㅍ: 'p', ㅈ: 'j', ㅉ: 'jj', ㅊ: 'c', ㅅ: 's', ㅆ: 'ss',
  ㄴ: 'n', ㅁ: 'm', ㄹ: 'l', ㅇ: '', ㅎ: 'h',
  ㅏ: 'a', ㅐ: 'ae', ㅑ: 'ya', ㅒ: 'yae', ㅓ: 'eo', ㅔ: 'e', ㅕ: 'yeo', ㅖ: 'ye', ㅗ: 'o', ㅘ: 'wa', ㅙ: 'wae', ㅚ: 'oe', ㅛ: 'yo',
  ㅜ: 'u', ㅝ: 'wo', ㅞ: 'we', ㅟ: 'wi', ㅠ: 'yu', ㅡ: 'eu', ㅢ: 'ui', ㅣ: 'i',
}

/** For file names and ids only; learners never see it. Letter by letter, as it is written. */
export const slugOf = (source: string): string =>
  [...print(source).trim()]
    .map((sign) => {
      if (!isSyllable(sign)) return /[a-z0-9]/i.test(sign) ? sign.toLowerCase() : sign === ' ' ? '-' : ''
      const { onset, vowel, coda } = blockOf(sign)
      const below = coda === 'ㅇ' ? ['ng'] : (CLUSTERS[coda] ?? (coda ? [coda] : [])).map((letter) => FILE_LETTERS[letter] ?? letter)
      return FILE_LETTERS[onset]! + FILE_LETTERS[vowel]! + below.join('')
    })
    .join('')
    .replace(/-+/g, '-')
