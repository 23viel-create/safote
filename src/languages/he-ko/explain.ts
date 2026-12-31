import type { WordExplanation } from '../types'
import { heardOf } from './sounds'
import { analyze } from './words'

/** What a rule does to the word, in the words of `heardOf`. */
const NOTES: Readonly<Record<string, string>> = {
  קישור: 'הסיום קופץ לתנועה שאחריו.',
  מתיחה: 'עיצור עדין אחרי סיום סגור נמתח.',
  אפיון: 'סיום לפני נ׳ או מ׳ עולה לאף.',
  נשיפה: 'ה־{ㅎ} נבלעת בעיצור והופכת אותו לנשוף.',
  'ה׳ נופלת': 'ה־{ㅎ} לא נשמעת.',
  חנכוך: 'ט׳ או ד׳ לפני ״אִי״ נעשות צ׳ או ג׳.',
  נזילות: 'נ׳ ליד ל׳ נעשית ל׳.',
  'סיום כפול': 'משתי אותיות הסיום נשמעת כאן רק אחת.',
  'נ׳ נוספת': 'נכנסת נ׳ שלא נכתבת.',
  'סיום סגור': 'העיצור האחרון נסגר ולא משתחרר.',
}
const MAX_NOTES = 2

/** What a tap on a word of a story shows. */
export function explainWord(word: string): WordExplanation | null {
  const entry = analyze(word)
  if (!entry) return null
  const heard = heardOf(word)
  const notes = heard.noteL1!.split(' · ').flatMap((name) => NOTES[name] ?? [])
  return {
    glossL1: entry.glossL1,
    noteL1: notes.length > 0 ? notes.slice(0, MAX_NOTES).join(' ') : null,
    heard,
    ...(entry.partsL1 && { partsL1: entry.partsL1 }),
  }
}
