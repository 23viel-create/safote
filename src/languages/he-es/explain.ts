import type { WordExplanation } from '../types'
import { wordForm } from './seed/wordForms'
import { stressedSyllable, syllablesOf } from './syllables'

/** Where the letters could mislead someone who reads them as in English. Checked in this order. */
const NOTES: readonly (readonly [RegExp, string])[] = [
  [/(?:^|[^c])h/, '{h} לא נשמעת אף פעם.'],
  [/ll|y(?=[aeiouáéíóú])/, '{ll} ו-{y} הן י׳. בארגנטינה הן שׁ׳.'],
  [/j|g(?=[eiéí])/, 'ח׳ עברית רגילה, קצת רכה יותר.'],
  [/qu|gu(?=[eiéí])/, 'ה-{u} רק לכתיב, ולא נשמעת.'],
  [/z|c(?=[eiéí])/, 'כאן ס׳. ברוב ספרד הלשון יוצאת בין השיניים.'],
  [/^r|rr/, 'ר׳ מתגלגלת בקצה הלשון, כמה הקשות.'],
  [/v/, '{v} נשמעת בדיוק כמו {b}.'],
]
const MAX_NOTES = 2

/** What a mark above a vowel does, and what the letters do not give away. At most two notes. */
export function soundNote(word: string): string | null {
  const lower = word.toLowerCase()
  const notes: string[] = []
  if (/[áéíóú]/.test(lower)) {
    const syllables = syllablesOf(lower)
    notes.push(
      syllables.length === 1
        ? 'הסימן לא משנה את הצליל, רק מבדיל ממילה אחרת.'
        : `הסימן מראה איפה ההטעמה: {${syllables[stressedSyllable(lower)]}}.`,
    )
  }
  for (const [pattern, noteL1] of NOTES) if (pattern.test(lower)) notes.push(noteL1)
  return notes.length > 0 ? notes.slice(0, MAX_NOTES).join(' ') : null
}

/** What a tap on a word of a story shows. */
export function explainWord(word: string): WordExplanation | null {
  const form = wordForm(word)
  return form ? { glossL1: form.glossL1, noteL1: soundNote(word) } : null
}
