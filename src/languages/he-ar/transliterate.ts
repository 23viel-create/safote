import { normalizeArabic, wordForms } from './seed/wordForms'

/** Phrases that sound different from their words one by one. */
const PHRASES: readonly (readonly [string, string])[] = [
  ['إن شاء الله', 'אִנְשַאללַּה'],
  ['ما شاء الله', 'מַא שַאללַּה'],
  ['الحمد لله', 'אִל־חַמְדֻלִלַּאה'],
  ['سيارة عمي', 'סַיַארֵת עַמִּי'],
  ['شنطة إمي', 'שַנְטֵת אִמִי'],
  ['عطلة أسبوع', 'עֻטְלֵת אֻסְבּוּע'],
  ['طبخة اليوم', 'טַבְּחֵ׳ת אִל־יוֹם'],
  ['طبخة ستي', 'טַבְּחֵ׳ת סִתִי'],
  ['شجرة الليمون', 'שַגַ׳רֵת אִל־לַיְמוּן'],
  ['شجرة ليمون', 'שַגַ׳רֵת לַיְמוּן'],
]

/** Single letters, as in a list of root letters. */
const LETTERS: Readonly<Record<string, string>> = {
  ك: 'כּ', ت: 'ת', ب: 'בּ', ط: 'ט', خ: 'ח׳',
}

const WORD = /[\p{L}\p{M}\u0640\u200d]+/gu
const PUNCTUATION: Readonly<Record<string, string>> = { '،': ',', '؟': '?', '؛': ';' }

/**
 * Hebrew letters for how the text sounds in the city. `null` if any word is missing from the
 * dictionary: half a transliteration would mislead more than none.
 *
 * @param say Pronunciation of single words where it depends on who is addressed.
 */
export function transliterate(
  text: string,
  say: Readonly<Record<string, string>> = {},
): string | null {
  // An ending or a prefix, shown with a connecting line, is named by the text around it.
  if (text.includes('\u0640')) return null
  // Marks inside a word, such as `[ق]لب`, would cut it in two.
  let rest = normalizeArabic(text.replace(/[[\]*]/g, ''))
  for (const [phrase, sound] of PHRASES) rest = rest.replaceAll(phrase, sound)
  let isComplete = true
  const result = rest.replace(WORD, (word) => {
    if (/^\p{Script=Hebrew}/u.test(word)) return word
    const sound = say[word] ?? wordForms.get(word)?.transliteration ?? LETTERS[word]
    if (sound === undefined) isComplete = false
    return sound ?? word
  })
  return isComplete ? result.replace(/[،؟؛]/g, (mark) => PUNCTUATION[mark]!) : null
}
