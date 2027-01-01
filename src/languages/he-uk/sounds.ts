import { splitWords, stripStress } from '../../engine/stress'
import type { SpokenForm } from '../../engine/types'

/**
 * How Ukrainian sounds, in pointed Hebrew letters. Unlike Russian it is said almost as it is
 * written: an unstressed `о` stays `o`, and `д`, `б`, `г`, `з` at the end keep their voice.
 * `и` is written with a bare hiriq and `і` with a hiriq and a yod, because they are two vowels.
 */

const VOWEL_SIGNS: Readonly<Record<string, string>> = {
  а: 'ַ', е: 'ֶ', и: 'ִ', і: 'ִי', о: 'וֹ', у: 'וּ',
}
/** Letters that hold a `y` and a vowel. */
const IOTATED: Readonly<Record<string, string>> = { я: 'а', ю: 'у', є: 'е', ї: 'і' }

const CONSONANTS: Readonly<Record<string, string>> = {
  б: 'בּ', в: 'ב', г: 'ה', ґ: 'ג', д: 'ד', ж: 'ז׳', з: 'ז', й: 'י', к: 'ק', л: 'ל', м: 'מ',
  н: 'נ', п: 'פּ', р: 'ר', с: 'ס', т: 'ט', ф: 'פ', х: 'ח', ц: 'צ', ч: 'צ׳', ш: 'שׁ',
}
const FINAL: Readonly<Record<string, string>> = { מ: 'ם', נ: 'ן', פ: 'ף', צ: 'ץ', ה: 'הּ' }

/** What is said where it differs from what is written. Applied in this order. */
const RULES: readonly (readonly [RegExp, string])[] = [
  [/шістнадцять/g, 'шіснадцять'],
  [/шістдесят/g, 'шіздесят'],
  [/шістсот/g, 'шіссот'],
  [/щ/g, 'шч'],
  [/ться/g, 'цця'],
  [/шся/g, 'сся'],
  [/^зш/g, 'шш'],
  [/^(?:зч|сч)/g, 'шч'],
  [/тч/g, 'чч'],
  // A voiceless consonant takes the voice of the one after it. The other way round it does not.
  [/к(?=[бдзжґ])/g, 'ґ'],
  [/с(ь?)(?=[бдзжґ])/g, 'з$1'],
  [/т(ь?)(?=[бдзжґ])/g, 'д$1'],
  [/г(?=[кт])/g, 'х'],
  // A double consonant is only longer.
  [/([бвгґджзйклмнпрстфхцчш])\1/g, '$1'],
]

const isVowel = (letter: string | undefined) => letter !== undefined && 'аеиіоуяюєї'.includes(letter)

function wordSound(stressed: string): string {
  const word = RULES.reduce(
    (result, [from, to]) => result.replace(from, to),
    stripStress(stressed.toLowerCase()),
  )
  const letters = [...word]
  let out = ''
  letters.forEach((letter, i) => {
    const before = letters[i - 1]
    const after = letters[i + 1]
    const isStart = i === 0
    if (letter === 'ʼ') return
    if (letter === 'ь') {
      // Softens the consonant before it: a short `y` that is not a syllable.
      if (after !== 'о') out += 'ְי'
      return
    }
    if (isVowel(letter)) {
      const iotated = IOTATED[letter]
      const sign = VOWEL_SIGNS[iotated ?? letter]!
      const isAfterConsonant = !isStart && !isVowel(before)
      if (iotated) out += `${isAfterConsonant && before !== 'ʼ' ? 'ְ' : ''}י${sign}`
      else if (before === 'ь') out += `ְי${sign}`
      else out += `${isAfterConsonant ? '' : 'א'}${sign}`
      // A reader of Hebrew expects a letter under which to see the last vowel end.
      if (after === undefined && 'аеяє'.includes(letter)) out += 'ה'
      return
    }
    if (letter === 'в' && !isVowel(after)) {
      // Not `v` but the sound of an English `w`.
      out += isStart ? 'אוּ' : 'ו'
      return
    }
    if (letter === 'д' && after === 'з' && /дз(?:в|е|и)/.test(word)) {
      out += 'ד'
      return
    }
    const sound = CONSONANTS[letter]
    if (!sound) return
    if (after === undefined) out += FINAL[sound] ?? sound
    else out += sound + (isVowel(after) || after === 'ь' || after === 'ʼ' ? '' : letter === 'й' ? '' : 'ְ')
  })
  // The point belongs to the letter, and the geresh comes after it.
  return out.replace(/׳([\u05B0-\u05BC]+)/g, '$1׳')
}

/** @param text With stress marks. Everything but words and punctuation is dropped. */
export const soundOf = (text: string): string =>
  splitWords(text)
    .map((part, i) => (i % 2 === 1 ? (part === 'в' ? 'ב' : wordSoundOfParts(part)) : part.replace(/[«»„“"]/g, '')))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()

const wordSoundOfParts = (word: string) => word.split('-').map(wordSound).join('־')

/** The folded layer: the text with its stress, and the sound. */
export const heardAs = (stressed: string): SpokenForm => ({
  spoken: stressed.normalize('NFC'),
  soundL1: soundOf(stressed),
})
