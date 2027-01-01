import type { WordExplanation } from '../types'
import { wordForm } from './seed/wordForms'
import { lengthNote, soundOf } from './sounds'
import { compoundOf, withDots } from './spelling'

/** Where the letters could mislead someone who reads them as in English. In this order. */
const NOTES: readonly (readonly [RegExp, string])[] = [
  [/^(?:hab|is|nich|haste|willste|kannste|biste|’n|’ne|’nen|auf’m|mit’m|nix|ne|runter)$/, 'צורה של דיבור. בכתב רשמי היא מלאה.'],
  [/^(?:handy|job|team|jeans|chef|chefin|café|restaurant|toilette|computer)$/, 'מילה זרה, ונשמעת כמעט כמו במקור.'],
  [/^s[pt]/, '{s} לפני {p} או {t} בהתחלה היא שׁ׳.'],
  [/^v(?!ideo|ase|isum|elo)/, '{v} היא פ׳ רפה, כמו {f}.'],
  [/w/, '{w} היא ב׳ רפה.'],
  [/z|tz/, '{z} היא צ׳ של ״צבע״.'],
  [/ie/, '{ie} היא אִי ארוכה.'],
  [/ei/, '{ei} היא אַי.'],
  [/eu|äu/, '{eu} ו-{äu} הן אוֹי.'],
  [/ß/, '{ß} היא ס׳, והתנועה שלפניה ארוכה.'],
  [/[^aeiou]ig$|^(?:eilig|billig|wenig)$/, 'בסוף מילה {-ig} נשמעת כמו ב-{ich}.'],
  [/(?:[aou]|au)ch/, '{ch} אחרי {a, o, u} היא ח׳ מהגרון.'],
  [/ch/, '{ch} כאן רכה, מקדמת הפה: ח׳ שלוחשים בחיוך.'],
  [/[bdg]$/, 'בסוף מילה {b, d, g} נשמעות {p, t, k}.'],
  [/[^aeiouäöü]er$/, '{-er} בסוף היא אַ קצרה. ה-{r} לא נשמעת.'],
  [/ü/, '{ü}: לשון של אִי, שפתיים של אוּ.'],
  [/ö/, '{ö}: לשון של אֶ, שפתיים של אוֹ.'],
  [/^s[aeiouäöü]/, '{s} לפני תנועה היא ז׳.'],
]
const MAX_NOTES = 2

/** What the letters do not give away. At most two notes. */
export function soundNote(word: string): string | null {
  const lower = word.toLowerCase()
  const notes = NOTES.flatMap(([pattern, noteL1]) => (pattern.test(lower) ? [noteL1] : []))
  return notes.length > 0 ? notes.slice(0, MAX_NOTES).join(' ') : null
}

/** What a tap on a word of a story shows. The sound is that of Germany, which learners speak. */
export function explainWord(word: string): WordExplanation | null {
  const form = wordForm(word)
  if (!form) return null
  const noteL1 = lengthNote(word)
  const compound = compoundOf(word)
  return {
    glossL1: form.glossL1,
    noteL1: soundNote(word),
    ...(compound && { partsL1: compound.partsL1 }),
    heard: { spoken: withDots(word), soundL1: soundOf(word), ...(noteL1 && { noteL1 }) },
  }
}
