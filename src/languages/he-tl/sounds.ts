import { endsInStop, normalize, plain, stressedSyllable, syllablesOf } from './tuldik'

/** How Tagalog sounds, in pointed Hebrew letters, from a text with its marks. */

/** Words that are not said as they are written: markers, and English words as Filipinos say them. */
const SAID_AS: Readonly<Record<string, string>> = {
  ng: 'nang', mga: 'mangá', siyempre: 'syémpre', jeep: 'dyip', late: 'leyt', check: 'tsek', chat: 'tsat',
  text: 'tekst', send: 'send', phone: 'pon', cellphone: 'sélpon', charge: 'tsards', driver: 'dráyber',
  traffic: 'trápik', boss: 'bos', app: 'ap', email: 'ímeyl', message: 'mésids', shortcut: 'syórtkat',
  sorry: 'sóri', later: 'léyter', holiday: 'hálidey', cancel: 'kánsel', book: 'buk', alarm: 'alárm',
  emoji: 'imódyi', stress: 'istrés', download: 'dáwnlod', sir: 'ser', pizza: 'pítsa', hello: 'heló',
  enjoy: 'indyóy', closed: 'klosd', order: 'órder', stop: 'istáp', caregiver: 'kérgiber', joy: 'dyoy',
  cebu: 'sebú', haifa: 'háypa', israel: 'ísrael', quezon: 'késon', online: 'ónlayn', cruz: 'krus',
}

const CONSONANTS: Readonly<Record<string, string>> = {
  b: 'בּ', c: 'ק', d: 'ד', f: 'פ', g: 'ג', h: 'ה', j: 'ג׳', k: 'ק', l: 'ל', m: 'מ', n: 'נ', ng: 'נגֿ', p: 'פּ',
  q: 'ק', r: 'ר', s: 'ס', t: 'ט', ts: 'צ׳', dy: 'ג׳', sy: 'שׁ', v: 'ב', w: 'ו', x: 'קְס', y: 'י', z: 'ז', ñ: 'נְי',
}
const FINAL_FORMS: Readonly<Record<string, string>> = { מ: 'ם', נ: 'ן' }
const SHVA = 'ְ'
/** The usual sign over a stressed syllable in Hebrew. */
const STRESS = '\u05ab'

/** Point under the consonant, and the letter after it. */
const VOWELS: Readonly<Record<string, readonly [string, string]>> = {
  a: ['ַ', 'א'], e: ['ֶ', ''], i: ['ִ', 'י'], o: ['', 'וֹ'], u: ['', 'וּ'],
}
export const STOP = 'ʔ'

function soundOfWord(word: string): string {
  const marked = SAID_AS[normalize(word)] ?? word
  const stressAt = stressedSyllable(marked)
  const hasStop = endsInStop(marked)
  const syllables = syllablesOf(normalize(marked))
  let text = ''
  for (const [n, syllable] of syllables.entries()) {
    const letters = syllable.match(/ng|ts|dy|sy|./gu) ?? []
    const isLastSyllable = n === syllables.length - 1
    for (const [i, letter] of letters.entries()) {
      const isLast = isLastSyllable && i === letters.length - 1
      const vowel = VOWELS[letter]
      if (!vowel) {
        const consonant = CONSONANTS[letter] ?? ''
        const isClosed = !VOWELS[letters[i + 1] ?? '']
        text += isLast ? (FINAL_FORMS[consonant] ?? consonant) : consonant
        // `y` and `w` after a vowel are the end of a glide: `báhay`, `áraw`.
        if (isClosed && !isLast && !'wy'.includes(letter)) text += SHVA
        continue
      }
      const [point, after] = vowel
      if (i === 0) text += 'א'
      const end = !isLast ? (letter === 'a' && i === 0 ? '' : after) : hasStop ? after + STOP : letter === 'a' ? 'ה' : letter === 'e' ? 'ה' : after
      text += (isLast && letter === 'a' && !hasStop ? 'ָ' : point) + (n === stressAt ? STRESS : '') + end
    }
  }
  // The Alef that ends one vowel can carry the next.
  return text.replace(/([ַ]\u05ab?)אא/g, '$1א')
}

const WORD = /\p{L}[\p{L}\p{M}]*/gu

/** @param marked A text with its marks. */
export const soundOf = (marked: string): string =>
  marked
    .normalize('NFC')
    .replace(/["“”‘’'()]/g, '')
    .replace(WORD, soundOfWord)
    .replace(/\s+/g, ' ')
    .trim()

/** Whether print hides something that the marks show. */
export const hasMarks = (marked: string) => plain(marked) !== marked.normalize('NFC')
