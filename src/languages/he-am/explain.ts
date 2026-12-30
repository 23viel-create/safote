import type { WordExplanation } from '../types'
import { geminatesOf, hasEjective, soundOf, withoutSoundMarks } from './sounds'
import { secondReading, wordForm } from './seed/wordForms'

/** What the letters do not give away, or the ear of a Hebrew speaker does not expect. */
export function soundNote(marked: string): string | null {
  const word = withoutSoundMarks(marked)
  const long = [...new Set(geminatesOf(marked).map((i) => word[i]!))]
  const notes: string[] = []
  if (long.length > 0) {
    notes.push(`${long.map((letter) => `{${letter}}`).join(' ו-')} ${long.length > 1 ? 'ארוכות' : 'ארוכה'}: מחזיקים אותה עוד רגע.`.replace('ארוכות: מחזיקים אותה', 'ארוכות: מחזיקים אותן'))
  }
  if (hasEjective(soundOf(marked))) notes.push('״!״ הוא עיצור שמתפוצץ מגרון סגור, בלי רוח.')
  if (/[\u1210-\u1217\u1280-\u1287\u12d0-\u12d7\u1220-\u1227\u1340-\u1347]/.test(word)) {
    notes.push('כתיב היסטורי: זוכרים אותו יחד עם המילה.')
  }
  return notes.length > 0 ? notes.slice(0, 2).join(' ') : null
}

/**
 * What a tap on a word of a story shows. Where one spelling is two words, both are there, since
 * the page alone does not tell them apart.
 */
export function explainWord(word: string): WordExplanation | null {
  const form = wordForm(word)
  if (!form) return null
  const other = secondReading(word)
  return {
    glossL1: other ? `${form.glossL1}, או: ${other.glossL1} (${soundOf(other.marked)})` : form.glossL1,
    noteL1: soundNote(form.marked),
    heard: { spoken: word, soundL1: soundOf(form.marked) },
  }
}
