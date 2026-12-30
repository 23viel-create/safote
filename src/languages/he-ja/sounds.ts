import type { RubyPart, SpokenForm } from '../../engine/types'

/**
 * How Japanese is said, worked out from a reading in hiragana. Sources write `'` after the mora
 * where the voice drops (`あ'め` rain, `あめ` candy), and `.` between two vowels that only look
 * like a long one (`おも.う`).
 */

const SMALL = 'ゃゅょぁぃぅぇぉ'

const ROWS: Readonly<Record<string, string>> = {
  '': 'あいうえお', k: 'かきくけこ', g: 'がぎぐげご', s: 'さしすせそ', z: 'ざじずぜぞ', t: 'たちつてと',
  d: 'だぢづでど', n: 'なにぬねの', h: 'はひふへほ', b: 'ばびぶべぼ', p: 'ぱぴぷぺぽ', m: 'まみむめも',
  r: 'らりるれろ',
}
const VOWELS = 'aiueo'

interface Kana {
  consonant: string
  vowel: string
}

const KANA: ReadonlyMap<string, Kana> = new Map([
  ...Object.entries(ROWS).flatMap(([consonant, row]) =>
    [...row].map((kana, i): [string, Kana] => [kana, { consonant, vowel: VOWELS[i]! }]),
  ),
  ['し', { consonant: 'sh', vowel: 'i' }],
  ['じ', { consonant: 'j', vowel: 'i' }],
  ['ぢ', { consonant: 'j', vowel: 'i' }],
  ['ち', { consonant: 'ch', vowel: 'i' }],
  ['つ', { consonant: 'ts', vowel: 'u' }],
  ['づ', { consonant: 'z', vowel: 'u' }],
  ['ふ', { consonant: 'f', vowel: 'u' }],
  ['や', { consonant: 'y', vowel: 'a' }],
  ['ゆ', { consonant: 'y', vowel: 'u' }],
  ['よ', { consonant: 'y', vowel: 'o' }],
  ['わ', { consonant: 'w', vowel: 'a' }],
  ['を', { consonant: '', vowel: 'o' }],
])

const SMALL_VOWEL: Readonly<Record<string, string>> = {
  ゃ: 'a', ゅ: 'u', ょ: 'o', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
}
/** These already are what a small `ゃ` makes of the others. */
const PALATAL = new Set(['sh', 'j', 'ch'])

export interface Mora extends Kana {
  /** As written, with a small sign that belongs to it. */
  kana: string
  /** `pause` is the held breath of a small っ, `nasal` the ん that takes a beat of its own. */
  kind: 'plain' | 'long' | 'pause' | 'nasal'
  /** The voice drops right after it. */
  isDrop: boolean
}

export const toHiragana = (text: string): string =>
  text.replace(/[ァ-ヶ]/g, (sign) => String.fromCharCode(sign.charCodeAt(0) - 0x60))

/** Whether a vowel sign only makes the vowel before it longer. */
const isLengthening = (before: string, { consonant, vowel }: Kana) =>
  consonant === '' &&
  (before === vowel || (before === 'o' && vowel === 'u') || (before === 'e' && vowel === 'i'))

/** The beats of a reading. Each takes the same time, also a long vowel, っ and ん. */
export function moraeOf(reading: string): Mora[] {
  const morae: Mora[] = []
  let isBroken = false
  const signs = [...reading]
  signs.forEach((written, i) => {
    const sign = toHiragana(written)
    const last = morae.at(-1)
    if (sign === "'") {
      last!.isDrop = true
    } else if (sign === '.') {
      isBroken = true
      return
    } else if (SMALL.includes(sign)) {
      last!.kana += written
      const isGlide = 'ゃゅょ'.includes(sign)
      last!.consonant += isGlide && !PALATAL.has(last!.consonant) ? 'y' : ''
      last!.vowel = SMALL_VOWEL[sign]!
    } else if (sign === 'っ' || sign === 'ん') {
      const kind = sign === 'っ' ? 'pause' : 'nasal'
      morae.push({ kana: written, consonant: '', vowel: '', kind, isDrop: false })
    } else {
      const kana = sign === 'ー' ? { consonant: '', vowel: last?.vowel ?? '' } : KANA.get(sign)
      if (!kana) throw new Error(`No sound for "${written}" in "${reading}"`)
      const hasSmall = SMALL.includes(toHiragana(signs[i + 1] ?? ' '))
      const isLong =
        sign === 'ー' ||
        (!isBroken && !hasSmall && !!last && last.vowel !== '' && isLengthening(last.vowel, kana))
      morae.push({
        ...kana,
        // The third of three keeps the length going: おおきい has two long vowels.
        ...(isLong && { vowel: last!.vowel }),
        kana: written,
        kind: isLong ? 'long' : 'plain',
        isDrop: false,
      })
    }
    isBroken = false
  })
  return morae
}

const DROP = '↓'

/** The reading as people say it, with an arrow where the voice drops. */
export const spokenKana = (morae: readonly Mora[]): string =>
  morae.map(({ kana, isDrop }) => kana + (isDrop ? DROP : '')).join('')

/** Plain kana, as they stand above a character. */
export const plainKana = (reading: string): string => reading.replace(/['.]/g, '')

const CONSONANTS: Readonly<Record<string, string>> = {
  '': 'א', k: 'ק', g: 'ג', s: 'ס', sh: 'שׁ', z: 'ז', j: 'ג׳', t: 'ט', ch: 'צ׳', ts: 'צ', d: 'ד',
  n: 'נ', h: 'ה', f: 'פ', b: 'בּ', p: 'פּ', m: 'מ', y: 'י', r: 'ר', w: 'ווּ',
}
const HEBREW_VOWELS: Readonly<Record<string, string>> = { a: 'ָ', i: 'ִי', u: 'וּ', e: 'ֶ', o: 'וֹ' }

const VOICELESS = /^(k|s|sh|t|ch|ts|h|f|p)y?$/

/**
 * Which beats lose their voice: `i` and `u` between two voiceless consonants, and the `u` of
 * です and ます at the end. Two in a row, or one that carries the drop, keep it.
 */
function whispered(morae: readonly Mora[]): boolean[] {
  const result: boolean[] = []
  morae.forEach((mora, i) => {
    const next = morae[i + 1]
    const isHigh = mora.kind === 'plain' && (mora.vowel === 'i' || mora.vowel === 'u')
    const isPoliteEnd =
      !next && mora.kana === 'す' && ['で', 'ま'].includes(morae[i - 1]?.kana ?? '')
    const isBetween = next?.kind === 'plain' && VOICELESS.test(next.consonant)
    result.push(
      isHigh && !mora.isDrop && VOICELESS.test(mora.consonant) && !result[i - 1] &&
        (isPoliteEnd || isBetween),
    )
  })
  return result
}

/** In Hebrew letters: `·` is a held breath, `ː` a second beat of the same vowel, `↓` the drop. */
export function hebrewOf(morae: readonly Mora[]): string {
  const isWhispered = whispered(morae)
  return morae
    .map(({ consonant, vowel, kind, isDrop }, i) => {
      const drop = isDrop ? DROP : ''
      const next = morae[i + 1]
      if (kind === 'pause') return `·${drop}`
      if (kind === 'nasal') return (next ? 'נְ' : 'ן') + drop
      if (kind === 'long') return `ː${drop}`
      const glides = consonant.length > 1 && consonant.endsWith('y')
      const base = CONSONANTS[glides ? consonant.slice(0, -1) : consonant]!
      if (isWhispered[i]) return `${base}(${vowel === 'u' ? 'וּ' : 'י'})`
      // Hebrew writes a last a or e with a silent letter.
      const isLast = !next && (vowel === 'a' || vowel === 'e')
      const sound = consonant === 'w' ? `וו${HEBREW_VOWELS[vowel]}` : base + (glides ? 'ְי' : '') + HEBREW_VOWELS[vowel]
      return sound + (isDrop && isLast ? '' : drop) + (isLast ? 'ה' : '') + (isDrop && isLast ? drop : '')
    })
    .join('')
}

/** High and low beats: `HL`, `LH`, and `LH-L` when only the next particle drops. */
export function melodyOf(morae: readonly Mora[]): string {
  const drop = morae.findIndex(({ isDrop }) => isDrop)
  const beats = morae.map((_, i) => {
    if (drop === 0) return i === 0 ? 'H' : 'L'
    return i === 0 || (drop !== -1 && i > drop) ? 'L' : 'H'
  })
  return beats.join('') + (drop > 0 && drop === morae.length - 1 ? '-L' : '')
}

const beats = (count: number) => (count === 1 ? 'מורה אחת' : `${count} מורות`)

/** The listening layer of one word. */
export function heardWord(reading: string): SpokenForm {
  const morae = moraeOf(reading)
  return {
    spoken: spokenKana(morae),
    soundL1: hebrewOf(morae),
    noteL1: `${beats(morae.length)} · ${melodyOf(morae)}`,
  }
}

export interface SpokenWord {
  reading: string
  /** Leans on the word before it, and gives up its own drop when that one already had one. */
  isAttached: boolean
}

/** The listening layer of words that are said in one breath each. */
export function heardOf(breaths: readonly (readonly SpokenWord[])[]): SpokenForm {
  let count = 0
  const said = breaths.map((words) => {
    let hasDropped = false
    const parts: { morae: Mora[]; isAttached: boolean }[] = words.map(({ reading, isAttached }) => {
      if (!isAttached) hasDropped = false
      const morae = moraeOf(reading).map((mora) =>
        isAttached && hasDropped ? { ...mora, isDrop: false } : mora,
      )
      hasDropped ||= morae.some(({ isDrop }) => isDrop)
      count += morae.length
      return { morae, isAttached }
    })
    // A particle is part of the word before it, for the ear.
    const groups = parts.reduce<Mora[][]>((all, { morae, isAttached }) => {
      if (isAttached && all.length > 0) all.at(-1)!.push(...morae)
      else all.push([...morae])
      return all
    }, [])
    return groups
  })
  const lines = said.flat()
  return {
    spoken: lines.map(spokenKana).join(' '),
    soundL1: lines.map(hebrewOf).join(' '),
    noteL1: beats(count),
  }
}

const isKana = (sign: string) => /[\p{Script=Hiragana}\p{Script=Katakana}ー]/u.test(sign)

/**
 * Lays a reading over a word: `食べる` with `たべる` puts `た` above `食` and nothing above the
 * rest. `null` when there is no character that needs it.
 */
export function rubyPartsOf(surface: string, reading: string): RubyPart[] | null {
  const runs = surface.match(/[\p{Script=Hiragana}\p{Script=Katakana}ー]+|[^\p{Script=Hiragana}\p{Script=Katakana}ー]+/gu) ?? []
  if (runs.every((run) => isKana(run[0]!))) return null
  // Particles inside a word are written `は` and `へ`, and said `わ` and `え`.
  const kana = (run: string) => toHiragana(run).replace(/は/g, '[はわ]').replace(/へ/g, '[へえ]')
  const pattern = runs.map((run) => (isKana(run[0]!) ? kana(run) : '(.+?)')).join('')
  const sounds = new RegExp(`^${pattern}$`, 'u').exec(toHiragana(plainKana(reading)))?.slice(1)
  if (!sounds) throw new Error(`"${reading}" is not a reading of "${surface}"`)
  return runs.map((run) => (isKana(run[0]!) ? { text: run } : { text: run, ruby: sounds.shift()! }))
}

const ROMAN: Readonly<Record<string, string>> = { sh: 'sh', j: 'j', ch: 'ch', ts: 'ts', f: 'f' }

/** For file names and ids only; learners never see it. The digit is the beat of the drop. */
export function slugOf(reading: string): string {
  const morae = moraeOf(reading)
  const drop = morae.findIndex(({ isDrop }) => isDrop) + 1
  const text = morae
    .map(({ consonant, vowel, kind }) =>
      kind === 'pause' ? 'q' : kind === 'nasal' ? 'n-' : kind === 'long' ? 'x' : (ROMAN[consonant] ?? consonant) + vowel,
    )
    .join('')
    .replace(/-$/, '')
  return drop > 0 ? `${text}${drop}` : text
}
