import type { SpokenForm } from '../../engine/types'

/**
 * How Thai is said, worked out from how it is written. The word table gives each word the way a
 * Thai dictionary does, as syllables in Thai letters (`สะ-หวัด-ดี`), and the rules of the script
 * do the rest: class, tone, length, and the sound in Hebrew letters. None of it is typed by hand.
 * `็` marks a vowel that is short although it is written long (`ต็้อง`).
 */

export type Tone = 'mid' | 'low' | 'falling' | 'high' | 'rising'
export type ConsonantClass = 'mid' | 'high' | 'low'
type Vowel = 'a' | 'i' | 'y' | 'u' | 'e' | 'x' | 'o' | 'c' | 'v' | 'ia' | 'ya' | 'ua'

export interface Syllable {
  text: string
  /** One consonant, or two that are said together. */
  onset: readonly string[]
  consonantClass: ConsonantClass
  vowel: Vowel
  isLong: boolean
  /** `k t p n m g y w`, or nothing. `g` is the sound at the end of `ลิง`. */
  coda: string
  tone: Tone
}

const MID = 'กจฎฏดตบปอ'
const HIGH = 'ขฃฉฐถผฝศษสห'

const classOf = (consonant: string): ConsonantClass =>
  MID.includes(consonant) ? 'mid' : HIGH.includes(consonant) ? 'high' : 'low'

const CODAS: readonly (readonly [string, string])[] = [
  ['กขคฆ', 'k'], ['จชซฌฎฏฐฑฒดตถทธศษส', 't'], ['บปพฟภ', 'p'], ['นณญรลฬ', 'n'], ['ม', 'm'], ['ง', 'g'], ['ย', 'y'], ['ว', 'w'],
]
const codaOf = (letter = '') =>
  letter === '' ? '' : CODAS.find(([letters]) => letters.includes(letter))![1]

const SINGLE = '[ก-ฮ]'
/** Two letters that open a syllable together. `ห` and `อ` only lend their class. */
const CLUSTER = '(?:ห[งญนมยรลว]|อย|[กขคตปผพ][รล]|[กขค]ว)'
const F = `(${SINGLE})?`

/** Written form, vowel, and whether it is long. `C` stands for what opens the syllable. */
const SHAPES: readonly (readonly [string, Vowel, boolean, string?])[] = [
  [`เCีย${F}`, 'ia', true],
  [`เCือ${F}`, 'ya', true],
  [`เCาะ`, 'c', false],
  [`เCา`, 'a', false, 'w'],
  [`เCอะ`, 'v', false],
  [`เCย`, 'v', true, 'y'],
  [`เCอ${F}`, 'v', true],
  [`เCิ็(${SINGLE})`, 'v', false],
  [`เCิ(${SINGLE})`, 'v', true],
  [`เCะ`, 'e', false],
  [`เC็${F}`, 'e', false],
  [`เC${F}`, 'e', true],
  [`แCะ`, 'x', false],
  [`แC็${F}`, 'x', false],
  [`แC${F}`, 'x', true],
  [`โCะ`, 'o', false],
  [`โC${F}`, 'o', true],
  [`[ไใ]Cย?`, 'a', false, 'y'],
  [`Cัว`, 'ua', true],
  [`Cว(${SINGLE})`, 'ua', true],
  [`Cั(${SINGLE})`, 'a', false],
  [`Cะ`, 'a', false],
  [`Cา${F}`, 'a', true],
  [`Cำ`, 'a', false, 'm'],
  [`Cิ${F}`, 'i', false],
  [`Cี${F}`, 'i', true],
  [`Cึ${F}`, 'y', false],
  [`Cือ`, 'y', true],
  [`Cื(${SINGLE})`, 'y', true],
  [`Cุ${F}`, 'u', false],
  [`Cู${F}`, 'u', true],
  [`C็อ${F}`, 'c', false],
  [`Cอ${F}`, 'c', true],
  [`Cรร(${SINGLE})`, 'a', false],
  [`Cรร`, 'a', false, 'n'],
  [`Cร`, 'c', true, 'n'],
  [`C(${SINGLE})`, 'o', false],
]

/** Between `แ` or `เ` and nothing, `ว` closes the syllable, as in the word for a glass. */
const CLOSING_W = new Set([`เC${F}`, `แC${F}`, `เC็${F}`])

const patterns = SHAPES.flatMap(([shape, vowel, isLong, coda]) =>
  (CLOSING_W.has(shape) ? [`${CLUSTER}(?<!ว$)`, SINGLE] : [CLUSTER, SINGLE]).map((onset) => ({
    pattern: new RegExp(`^${shape.replace('C', `(${onset})`)}$`),
    vowel,
    isLong,
    coda,
  })),
)

const TONE_MARKS = '่้๊๋'

function toneOf(consonantClass: ConsonantClass, mark: string, isLong: boolean, coda: string): Tone {
  if (mark === '๊') return 'high'
  if (mark === '๋') return 'rising'
  if (mark === '่') return consonantClass === 'low' ? 'falling' : 'low'
  if (mark === '้') return consonantClass === 'low' ? 'high' : 'falling'
  const isDead = ['k', 't', 'p'].includes(coda) || (coda === '' && !isLong)
  if (!isDead) return consonantClass === 'high' ? 'rising' : 'mid'
  if (consonantClass !== 'low') return 'low'
  return isLong ? 'falling' : 'high'
}

/** Takes one written syllable apart by the rules of the script. */
export function parseSyllable(text: string): Syllable {
  const mark = [...text].find((char) => TONE_MARKS.includes(char)) ?? ''
  const bare = text.replace(mark, '')
  const found = patterns.flatMap(({ pattern, ...shape }) => {
    const match = pattern.exec(bare)
    return match ? [{ ...shape, opening: match[1]!, last: match[2] }] : []
  })[0]
  if (!found) throw new Error(`"${text}" is not one Thai syllable`)
  const { opening, last, vowel, isLong } = found
  const coda = found.coda ?? codaOf(last)
  const consonantClass = classOf(opening[0]!)
  const isLed = opening.length === 2 && /^[หอ]/.test(opening)
  return {
    text,
    onset: isLed ? [opening[1]!] : [...opening],
    consonantClass,
    vowel,
    isLong,
    coda,
    tone: toneOf(consonantClass, mark, isLong, coda),
  }
}

/** @param reading Syllables with a hyphen between them. */
export const syllablesOf = (reading: string): Syllable[] => reading.split('-').map(parseSyllable)

// --- In Hebrew letters -------------------------------------------------------------------------

const DAGESH = '\u05bc'
const GERESH = '\u05f3'
const [PATAH, HIRIQ, SEGOL, HOLAM, QUBUTS, SHVA] = ['\u05b7', '\u05b4', '\u05b6', '\u05b9', '\u05bb', '\u05b0']

/** Letter, what stands on it, and `ה` for the breath after it. */
const ONSETS: readonly (readonly [string, string, string?, 'ה'?])[] = [
  ['ก', 'ק'], ['ขคฆ', 'ק', '', 'ה'], ['ง', 'נג'], ['จ', 'צ', GERESH], ['ฉชฌ', 'צ', GERESH, 'ה'], ['ซศษส', 'ס'],
  ['ญย', 'י'], ['ดฎ', 'ד'], ['ตฏ', 'ט'], ['ถทธฐฑฒ', 'ט', '', 'ה'], ['นณ', 'נ'], ['บ', `ב${DAGESH}`], ['ป', `פ${DAGESH}`],
  ['ผพภ', `פ${DAGESH}`, '', 'ה'], ['ฝฟ', 'פ'], ['ม', 'מ'], ['ร', 'ר'], ['ลฬ', 'ל'], ['ว', 'וו'], ['หฮ', 'ה'], ['อ', 'א'],
]
const onsetOf = (consonant: string) => ONSETS.find(([letters]) => letters.includes(consonant))!

/** The point under the letter, and what follows it. `°`: loose lips. `^`: an open mouth. */
const VOWELS: Readonly<Record<Vowel, { short: readonly [string, string]; long: readonly [string, string] }>> = {
  a: { short: [PATAH, ''], long: [PATAH, 'א'] },
  i: { short: [HIRIQ, ''], long: [HIRIQ, 'י'] },
  y: { short: [QUBUTS, '°'], long: ['', `ו${DAGESH}°`] },
  u: { short: [QUBUTS, ''], long: ['', `ו${DAGESH}`] },
  e: { short: [SEGOL, ''], long: [SEGOL, 'א'] },
  x: { short: [SEGOL, '^'], long: [SEGOL, 'א^'] },
  o: { short: [HOLAM, ''], long: ['', `ו${HOLAM}`] },
  c: { short: [HOLAM, '^'], long: ['', `ו${HOLAM}^`] },
  v: { short: [HOLAM, '°'], long: ['', `ו${HOLAM}°`] },
  ia: { short: [HIRIQ, `יא${PATAH}`], long: [HIRIQ, `יא${PATAH}`] },
  ya: { short: ['', `ו${DAGESH}°א${PATAH}`], long: ['', `ו${DAGESH}°א${PATAH}`] },
  ua: { short: ['', `ו${DAGESH}א${PATAH}`], long: ['', `ו${DAGESH}א${PATAH}`] },
}
const CODA_L1: Readonly<Record<string, string>> = {
  '': '', k: 'ק', t: 'ט', p: `פ${DAGESH}`, n: 'נ', m: 'מ', g: 'נג', y: 'י', w: `או${DAGESH}`,
}

export function hebrewSyllable({ onset, vowel, isLong, coda }: Syllable): string {
  const [point, after] = VOWELS[vowel][isLong ? 'long' : 'short']
  const last = onset.length - 1
  const opening = onset
    .map((consonant, i) => {
      const [, letter, mark = '', breath = ''] = onsetOf(consonant)
      const under = i === last ? point : SHVA
      return breath ? `${letter}${mark}${breath}${under}` : `${letter}${under}${mark}`
    })
    .join('')
  return opening + after + CODA_L1[coda]
}

const FINAL: Readonly<Record<string, string>> = { נ: 'ן', מ: 'ם' }
/** Syllables of a word with a hyphen between them. */
export const hebrewWord = (syllables: readonly Syllable[]) =>
  syllables.map(hebrewSyllable).join('-').replace(/[נמ]$/, (letter) => FINAL[letter]!)

// --- What the folded layer says ----------------------------------------------------------------

export const TONE_L1: Readonly<Record<Tone, string>> = {
  mid: 'אמצעי', low: 'נמוך', falling: 'יורד', high: 'גבוה', rising: 'עולה',
}
const CLASS_L1: Readonly<Record<ConsonantClass, string>> = { mid: 'אמצע', high: 'גבוה', low: 'נמוך' }

const describe = ({ tone, isLong, consonantClass }: Syllable) =>
  `טון ${TONE_L1[tone]}, תנועה ${isLong ? 'ארוכה' : 'קצרה'}, עיצור ${CLASS_L1[consonantClass]}`

/** Tone, length and class, for each syllable of a word. */
export function syllableNote(syllables: readonly Syllable[]): string {
  if (syllables.length === 1) return `${describe(syllables[0]!)}.`
  return syllables.map((syllable, i) => `הברה ${i + 1}: ${describe(syllable)}.`).join(' ')
}

export interface SaidWord {
  /** As it is printed. */
  surface: string
  /** What is really said, when everyday speech has another form of the word. */
  said?: string
  /** Of the form that is said. */
  reading: string
}

/** Without the sign for a short vowel where ordinary spelling has none. */
const spelled = (reading: string) => reading.replace(/็(?=[่้])/g, '').replaceAll('ิ็', 'ิ')

/** One word: how it is read, letter by letter in Thai, in Hebrew letters, and each of its tones. */
export function heardWord({ surface, said = surface, reading }: SaidWord): SpokenForm {
  const syllables = syllablesOf(reading)
  const isPlain = said === surface && spelled(reading).replaceAll('-', '') === surface
  return {
    ...(!isPlain && { standard: surface }),
    spoken: isPlain ? surface : spelled(reading),
    soundL1: hebrewWord(syllables),
    noteL1: syllableNote(syllables),
  }
}

/** A whole text: its words, with a comma where the text has a space, and the melody of its tones. */
export function heardText(breaths: readonly (readonly SaidWord[])[]): SpokenForm {
  const write = (form: (word: SaidWord) => string) => breaths.map((breath) => breath.map(form).join('')).join(' ')
  const [text, said] = [write(({ surface }) => surface), write(({ surface, said: form = surface }) => form)]
  const syllables = breaths.map((breath) => breath.map(({ reading }) => syllablesOf(reading)))
  return {
    ...(said !== text && { standard: text }),
    spoken: said,
    soundL1: syllables.map((breath) => breath.map(hebrewWord).join(' ')).join(', '),
    noteL1: `טונים: ${syllables
      .map((breath) => breath.map((word) => word.map(({ tone }) => TONE_L1[tone]).join('־')).join(' '))
      .join(', ')}`,
  }
}

// --- Names of files and ids --------------------------------------------------------------------

const ONSET_NAMES: readonly (readonly [string, string])[] = [
  ['ก', 'k'], ['ขคฆ', 'kh'], ['ง', 'ng'], ['จ', 'j'], ['ฉชฌ', 'ch'], ['ซศษส', 's'], ['ญย', 'y'], ['ดฎ', 'd'], ['ตฏ', 't'],
  ['ถทธฐฑฒ', 'th'], ['นณ', 'n'], ['บ', 'b'], ['ป', 'p'], ['ผพภ', 'ph'], ['ฝฟ', 'f'], ['ม', 'm'], ['ร', 'r'], ['ลฬ', 'l'],
  ['ว', 'w'], ['หฮ', 'h'], ['อ', 'q'],
]
const TONE_NUMBERS: Readonly<Record<Tone, number>> = { mid: 0, low: 1, falling: 2, high: 3, rising: 4 }

/** ASCII name of a syllable, never shown: what sounds the same has the same name. */
const nameOf = ({ onset, vowel, isLong, coda, tone }: Syllable) =>
  [
    ...onset.map((consonant) => ONSET_NAMES.find(([letters]) => letters.includes(consonant))![1]),
    isLong && vowel.length === 1 ? vowel.repeat(2) : vowel,
    coda === 'g' ? 'ng' : coda,
    TONE_NUMBERS[tone],
  ].join('')

export const slugOf = (reading: string): string => syllablesOf(reading).map(nameOf).join('-')
