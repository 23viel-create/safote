import { SPLIT_I, hasAccent } from './syllables'

/**
 * How Greek sounds, in pointed Hebrew letters, one hyphen between syllables and a sign over the
 * stressed one. ת׳ is `θ`, ד׳ is `δ`, ר׳ is the `γ` of the throat, and a plain ר is always the tap
 * of the tongue, `ρ`. Everything follows from the spelling, except for what the lists here name.
 */

/** The usual sign over a stressed syllable in Hebrew. */
const STRESS = '\u05ab'
const SHVA = 'ְ'

type Sound =
  | { kind: 'consonant'; sign: string; closes?: boolean }
  | { kind: 'vowel'; vowel: 'a' | 'e' | 'i' | 'o' | 'u'; isStressed: boolean }

/** Loan words without the faint m or n before `μπ`, `ντ`, `γκ` in the middle. */
const isPlainStop = (word: string) => /^(?:μπαμπά.*)$/u.test(word)

const SINGLE: Readonly<Record<string, string>> = {
  β: 'ב', δ: 'ד׳', ζ: 'ז', θ: 'ת׳', κ: 'ק', λ: 'ל', μ: 'מ', ν: 'נ', π: 'פּ', ρ: 'ר', τ: 'ט', φ: 'פ',
}
const VOWELS: readonly (readonly [RegExp, 'a' | 'e' | 'i' | 'o' | 'u'])[] = [
  [/^ο[υύ]/u, 'u'], [/^α[ιί]/u, 'e'], [/^[εο][ιί]/u, 'i'], [/^υ[ιί]/u, 'i'],
  [/^[αά]/u, 'a'], [/^[εέ]/u, 'e'], [/^[οόωώ]/u, 'o'], [/^[ηήιίϊΐυύϋΰ]/u, 'i'],
]
const isVowelStart = (rest: string) => VOWELS.some(([pattern]) => pattern.test(rest))
const isFrontStart = (rest: string) => /^(?:α[ιί]|[εέηήιίϊΐυύ]|ο[ιί])/u.test(rest)

/** The sounds of one word, in order. */
function soundsOf(word: string): Sound[] {
  const sounds: Sound[] = []
  const add = (sign: string, closes = false) => sounds.push({ kind: 'consonant', sign, ...(closes && { closes }) })
  const splitsI = SPLIT_I.test(word)
  let i = 0
  while (i < word.length) {
    const rest = word.slice(i)
    const previous = sounds.at(-1)
    const isInside = sounds.length > 0
    const take = (length: number) => (i += length)

    const diphthong = /^([αεη])([υύ])/u.exec(rest)
    if (diphthong) {
      const [, first, second] = diphthong
      const after = rest.slice(2)
      sounds.push({ kind: 'vowel', vowel: first === 'α' ? 'a' : first === 'ε' ? 'e' : 'i', isStressed: second === 'ύ' })
      // Before another `β` or `φ` only that one is heard.
      if (!/^[βφ]/u.test(after)) add(/^[θκξπσςτφχψ]|^$/u.test(after) ? 'פ' : 'ב', !isVowelStart(after))
      take(2)
      continue
    }
    const vowel = VOWELS.find(([pattern]) => pattern.test(rest))
    if (vowel) {
      const [text] = vowel[0].exec(rest)!
      const next = rest.slice(text.length)
      const isStressed = hasAccent(text)
      if (vowel[1] === 'i' && !isStressed) {
        if (!splitsI && previous?.kind === 'consonant' && isVowelStart(next)) {
          // `γεια`, `χιόνι`: the y is there already.
          if (previous.sign !== 'י') add('י')
          take(text.length)
          continue
        }
        // `τσάι`, `μαϊμού`: a short y after the vowel.
        if (previous?.kind === 'vowel' && /^[ιϊ]$/u.test(text) && !splitsI) {
          add('י', true)
          take(1)
          continue
        }
      }
      sounds.push({ kind: 'vowel', vowel: vowel[1], isStressed })
      take(text.length)
      continue
    }

    const pair = rest.slice(0, 2)
    const nasal = isInside && previous?.kind === 'vowel' && !isPlainStop(word)
    if (rest.startsWith('γγν')) take(1) // `συγγνώμη`
    else if (rest.startsWith('μπτ')) { add('מ'); add('פּ'); take(2) }
    else if (pair === 'μπ') { if (nasal) add('מ', true); add('בּ'); take(2) }
    else if (pair === 'ντ') { if (nasal) add('נ', true); add('ד'); take(2) }
    else if (pair === 'γκ' || pair === 'γγ') { if (nasal) add('נ', true); add('ג'); take(2) }
    else if (pair === 'γχ') { add('נ', true); take(1) }
    else if (pair === 'τσ') { add('צ'); take(2) }
    else if (pair === 'τζ') { add('דז'); take(2) }
    else if (rest[0] === rest[1]) take(1) // Double letters sound like one.
    else if (rest[0] === 'ξ') { add('ק'); add('ס'); take(1) }
    else if (rest[0] === 'ψ') { add('פּ'); add('ס'); take(1) }
    else if (/^[σς]/u.test(rest)) { add(/^.(?:[βγδζμνρ]|μπ|ντ|γκ)/u.test(rest) ? 'ז' : 'ס'); take(1) }
    else if (rest[0] === 'γ') { add(isFrontStart(rest.slice(1)) ? 'י' : 'ר׳'); take(1) }
    else if (rest[0] === 'χ') {
      add('ח')
      if (isFrontStart(rest.slice(1))) add('י')
      take(1)
    } else {
      const sign = SINGLE[rest[0]!]
      if (sign) add(sign)
      take(1)
    }
  }
  return sounds
}

const isVowel = (sound: Sound | undefined): sound is Extract<Sound, { kind: 'vowel' }> => sound?.kind === 'vowel'

/** One vowel in each. Of several consonants only those before ל, ר or י open a syllable together. */
function toSyllables(sounds: readonly Sound[]): Sound[][] {
  const at = sounds.flatMap((sound, i) => (isVowel(sound) ? [i] : []))
  if (at.length < 2) return [[...sounds]]
  const cuts = at.slice(1).map((vowel, i) => {
    let start = vowel
    while (start - 1 > at[i]!) {
      const sound = sounds[start - 1] as Extract<Sound, { kind: 'consonant' }>
      const next = sounds[start]
      const joins = start === vowel || (next?.kind === 'consonant' && /^[לרי]$/u.test(next.sign) && !/^[לרינמ]$/u.test(sound.sign)) ||
        (next?.kind === 'consonant' && next.sign === 'י')
      if (!joins || sound.closes) break
      start--
    }
    return start
  })
  return [0, ...cuts].map((start, i) => sounds.slice(start, cuts[i] ?? sounds.length))
}

const POINTS = { a: ['ַ', ''], e: ['ֶ', ''], i: ['ִ', 'י'], o: ['', 'וֹ'], u: ['', 'וּ'] } as const
const FINAL_FORMS: Readonly<Record<string, string>> = { מ: 'ם', נ: 'ן', פ: 'ף' }

/** A point goes on the letter itself, before the mark of ת׳. */
const pointed = (sign: string, point: string, mater: string) =>
  sign.endsWith('׳') ? `${sign.slice(0, -1)}${point}׳${mater}` : `${sign}${point}${mater}`

function writeSyllable(sounds: readonly Sound[], isLast: boolean, showsStress: boolean): string {
  const at = sounds.findIndex(isVowel)
  const nucleus = sounds[at]
  const write = (items: readonly Sound[]) => items.map((sound) => (sound.kind === 'consonant' ? sound.sign : ''))
  if (!isVowel(nucleus)) return write(sounds).join('')
  const before = write(sounds.slice(0, at))
  const after = write(sounds.slice(at + 1))
  const { vowel, isStressed } = nucleus
  const isOpen = after.length === 0
  let [point, mater]: [string, string] = [...POINTS[vowel]]
  if (isOpen && vowel === 'a') [point, mater] = isLast ? ['ָ', 'ה'] : [isStressed ? 'ָ' : 'ַ', before.length ? 'א' : '']
  if (isOpen && vowel === 'e' && isLast) mater = 'ה'
  const carrier = before.pop() ?? 'א'
  const onset = before.map((sign) => pointed(sign, SHVA, '')).join('')
  const closing = after.map((sign, i) => (i < after.length - 1 ? pointed(sign, SHVA, '') : sign)).join('')
  return (
    onset +
    pointed(carrier, point + (isStressed && showsStress ? STRESS : ''), mater) +
    (isLast ? closing.replace(/[מנפ]$/u, (letter) => FINAL_FORMS[letter]!) : closing)
  )
}

/** In a source, joins two words where the `ν` of the first gives its voice to the next: `τον+πατέρα`. */
export const JOINT = '+'
const VOICED_START: Readonly<Record<string, readonly [string, string]>> = {
  פּ: ['בּ', 'מ'], ט: ['ד', 'נ'], ק: ['ג', 'נ'], צ: ['דז', 'נ'],
}

/** Words that lean on their neighbours and get no sign. */
const isShort = (sounds: readonly Sound[]) => sounds.filter(isVowel).length < 2

/** What a word does to the next one is heard only when nothing stands between them. */
function soundOfRun(run: string): string {
  const words = run.split(/[ +]/u)
  const joints = run.match(/[ +]/gu) ?? []
  const all = words.map(soundsOf)
  for (const [i, joint] of joints.entries()) {
    const last = all[i]!.at(-1)
    const first = all[i + 1]![0]
    if (last?.kind !== 'consonant' || first?.kind !== 'consonant') continue
    const voiced = joint === JOINT ? VOICED_START[first.sign] : undefined
    if (voiced) {
      all[i + 1]![0] = { kind: 'consonant', sign: voiced[0] }
      all[i]![all[i]!.length - 1] = { kind: 'consonant', sign: voiced[1] }
    } else if (last.sign === 'ס' && /^(?:ב|ד׳|ר׳|ז|מ|נ|בּ|ד|ג|י|דז)$/u.test(first.sign)) {
      all[i]![all[i]!.length - 1] = { kind: 'consonant', sign: 'ז' }
    }
  }
  return all
    .map((sounds) => {
      const syllables = toSyllables(sounds)
      return syllables.map((part, i) => writeSyllable(part, i === syllables.length - 1, !isShort(sounds))).join('-')
    })
    .join(' ')
}

/** @param text As printed, possibly with `+`. Everything but words and punctuation is dropped. */
export const soundOf = (text: string): string =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/['’]/gu, '')
    .replace(/;/gu, '?')
    .replace(/\p{Script=Greek}+(?:[ +]\p{Script=Greek}+)*/gu, soundOfRun)
    .replace(/[^\u0590-\u05ff ,.:!?-]/gu, '')
    .replace(/\s+/gu, ' ')
    .trim()
